import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { ProgrammingLanguage, UserRole } from '@prisma/client';
import { IsBoolean, IsEnum } from 'class-validator';
import { JwtAuthGuard, RolesGuard } from '../auth/auth.guards';
import { AuthenticatedUser, CurrentUser, Roles } from '../common/decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.module';
import { CreateProblemDto } from '../problems/problems.module';
import { RedisService } from '../redis/redis.module';

class UpdateRoleDto {
  @ApiProperty({ enum: UserRole }) @IsEnum(UserRole) role: UserRole;
}

class PublishDto {
  @ApiProperty() @IsBoolean() isPublished: boolean;
}

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get('dashboard')
  async dashboard() {
    let dbUp = false;
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      dbUp = true;
    } catch {
      dbUp = false;
    }

    const [
      usersCount,
      problemsCount,
      publishedProblems,
      submissionsCount,
      acceptedCount,
      contestsCount,
      redisUp,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.problem.count(),
      this.prisma.problem.count({ where: { isPublished: true } }),
      this.prisma.submission.count(),
      this.prisma.submission.count({ where: { verdict: 'ACCEPTED' } }),
      this.prisma.contest.count(),
      this.redis.ping(),
    ]);

    let queueCounts: { waiting: number; active: number; failed: number } | null = null;
    if (redisUp) {
      try {
        const c = await this.redis.submissionQueue.getJobCounts('waiting', 'active', 'failed');
        queueCounts = {
          waiting: c.waiting ?? 0,
          active: c.active ?? 0,
          failed: c.failed ?? 0,
        };
      } catch {
        queueCounts = null;
      }
    }

    return {
      usersCount,
      problemsCount,
      publishedProblems,
      submissionsCount,
      acceptedCount,
      contestsCount,
      system: {
        database: dbUp ? 'up' : 'down',
        redis: redisUp ? 'up' : 'down',
        judgeQueue: queueCounts,
      },
    };
  }

  @Get('users')
  async users(@Query('search') search?: string) {
    return {
      items: await this.prisma.user.findMany({
        where: search?.trim()
          ? {
              OR: [
                { email: { contains: search.trim(), mode: 'insensitive' } },
                { username: { contains: search.trim(), mode: 'insensitive' } },
              ],
            }
          : undefined,
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: {
          id: true,
          email: true,
          username: true,
          role: true,
          isEmailVerified: true,
          createdAt: true,
          profile: { select: { displayName: true, xp: true, rating: true, solvedCount: true } },
        },
      }),
    };
  }

  @Patch('users/:id/role')
  async updateRole(
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target) {
      throw new NotFoundException('User not found.');
    }

    if (target.id === actor.sub && dto.role !== UserRole.ADMIN) {
      throw new BadRequestException('Administrators cannot demote their own account.');
    }

    if (target.role === UserRole.ADMIN && dto.role !== UserRole.ADMIN) {
      const adminCount = await this.prisma.user.count({ where: { role: UserRole.ADMIN } });
      if (adminCount <= 1) {
        throw new BadRequestException('Cannot demote the last remaining administrator.');
      }
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: { role: dto.role },
      select: { id: true, email: true, username: true, role: true },
    });
    return { user };
  }

  @Get('submissions')
  async submissions() {
    return {
      items: await this.prisma.submission.findMany({
        orderBy: { createdAt: 'desc' },
        take: 60,
        include: {
          user: { select: { id: true, username: true } },
          problem: { select: { id: true, code: true, title: true } },
        },
      }),
    };
  }

  @Get('problems')
  async problems() {
    return {
      items: await this.prisma.problem.findMany({
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { testCases: true, submissions: true } } },
      }),
    };
  }

  @Post('problems')
  async createProblem(@Body() dto: CreateProblemDto, @CurrentUser() user: AuthenticatedUser) {
    return this.prisma.problem.create({
      data: {
        code: dto.code.trim().toUpperCase(),
        slug: dto.slug.trim().toLowerCase(),
        title: dto.title.trim(),
        summary: dto.summary.trim(),
        description: dto.description,
        difficulty: dto.difficulty,
        inputFormat: dto.inputFormat,
        outputFormat: dto.outputFormat,
        constraints: dto.constraints,
        examplesJson: dto.examplesJson,
        tags: dto.tags,
        supportedLanguages: dto.supportedLanguages ?? [
          ProgrammingLanguage.PYTHON,
          ProgrammingLanguage.CPP,
          ProgrammingLanguage.JAVA,
        ],
        starterCodeJson: dto.starterCodeJson,
        editorial: dto.editorial,
        timeLimitMs: dto.timeLimitMs ?? 2000,
        memoryLimitMb: dto.memoryLimitMb ?? 256,
        xpReward: dto.xpReward ?? 40,
        isPublished: dto.isPublished ?? false,
        authorId: user.sub,
        testCases: {
          create: dto.testCases.map((tc, idx) => ({
            label: tc.label,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            isHidden: tc.isHidden ?? false,
            orderIndex: idx,
          })),
        },
      },
      include: { _count: { select: { testCases: true } } },
    });
  }

  @Patch('problems/:id/publish')
  async togglePublish(@Param('id') id: string, @Body() dto: PublishDto) {
    return this.prisma.problem.update({
      where: { id },
      data: { isPublished: dto.isPublished },
    });
  }
}

@Module({
  controllers: [AdminController],
})
export class AdminModule {}
