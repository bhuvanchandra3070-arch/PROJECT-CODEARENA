import { Controller, Get, Module, ServiceUnavailableException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.module';
import { RedisService } from '../redis/redis.module';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get('live')
  live() {
    return {
      status: 'ok',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  async ready() {
    const [dbOk, redisOk] = await Promise.all([
      this.checkDb(),
      this.redis.ping(),
    ]);

    const payload = {
      status: dbOk && redisOk ? 'ready' : 'not_ready',
      timestamp: new Date().toISOString(),
      services: {
        database: dbOk ? 'up' : 'down',
        redis: redisOk ? 'up' : 'down',
      },
    };

    if (!dbOk || !redisOk) {
      throw new ServiceUnavailableException(payload);
    }
    return payload;
  }

  @Get()
  async check() {
    const [dbOk, redisOk] = await Promise.all([
      this.checkDb(),
      this.redis.ping(),
    ]);

    let queueMetrics: { waiting: number; active: number; failed: number } | null = null;
    if (redisOk) {
      try {
        const counts = await this.redis.submissionQueue.getJobCounts('waiting', 'active', 'failed');
        queueMetrics = {
          waiting: counts.waiting ?? 0,
          active: counts.active ?? 0,
          failed: counts.failed ?? 0,
        };
      } catch {
        queueMetrics = null;
      }
    }

    return {
      status: dbOk && redisOk ? 'ok' : 'degraded',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      services: {
        api: 'up',
        database: dbOk ? 'up' : 'down',
        redis: redisOk ? 'up' : 'down',
      },
      judgeQueue: queueMetrics,
    };
  }

  private async checkDb(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}

@Module({
  controllers: [HealthController],
})
export class HealthModule {}
