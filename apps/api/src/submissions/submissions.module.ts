import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ProgrammingLanguage, SubmissionMode, SubmissionVerdict } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import type { SubmissionStatusEvent } from '@codearena/shared';
import { JwtAuthGuard } from '../auth/auth.guards';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/auth.decorators';
import { loadEnv } from '../config/env';
import { safeEqual } from '../common/security/csrf.middleware';
import { PrismaService } from '../prisma/prisma.module';
import { RealtimeGateway } from '../realtime/realtime.module';
import { RedisService } from '../redis/redis.module';

class CreateSubmissionDto {
  @ApiProperty() @IsString() problemId: string;
  @ApiProperty({ enum: ProgrammingLanguage }) @IsEnum(ProgrammingLanguage) language: ProgrammingLanguage;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(65536) code: string;
  @ApiPropertyOptional({ enum: SubmissionMode })
  @IsOptional()
  @IsEnum(SubmissionMode)
  mode?: SubmissionMode;
  @ApiPropertyOptional() @IsOptional() @IsString() contestId?: string;
}

@ApiTags('Submissions')
@Controller('submissions')
export class SubmissionsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly realtime: RealtimeGateway,
  ) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 12, ttl: 60_000 } })
  async create(@CurrentUser() authUser: AuthenticatedUser, @Body() dto: CreateSubmissionDto) {
    const problem = await this.prisma.problem.findFirst({
      where: {
        OR: [{ id: dto.problemId }, { code: dto.problemId.toUpperCase() }],
        isPublished: true,
      },
      include: { _count: { select: { testCases: true } } },
    });

    if (!problem) {
      throw new NotFoundException('Problem not found.');
    }

    const mode = dto.mode ?? SubmissionMode.SUBMIT;

    const submission = await this.prisma.submission.create({
      data: {
        userId: authUser.sub,
        problemId: problem.id,
        contestId: dto.contestId ?? null,
        language: dto.language,
        mode,
        code: dto.code,
        verdict: SubmissionVerdict.PENDING,
        totalCount: problem._count.testCases,
      },
    });

    // Queue job in BullMQ — NEVER execute untrusted code inside NestJS API!
    try {
      await this.redis.enqueueSubmission({
        submissionId: submission.id,
        userId: authUser.sub,
        problemId: problem.id,
        contestId: submission.contestId,
        language: dto.language,
        code: dto.code,
        mode,
        timeLimitMs: problem.timeLimitMs,
        memoryLimitMb: problem.memoryLimitMb,
      });
    } catch {
      await this.prisma.submission.update({
        where: { id: submission.id },
        data: {
          verdict: SubmissionVerdict.INTERNAL_ERROR,
          errorMessage:
            'Judge queue unavailable (ensure Redis and apps/judge-worker are running).',
        },
      });
    }

    const latest = await this.prisma.submission.findUnique({ where: { id: submission.id } });
    return { submission: latest };
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async list(
    @CurrentUser() authUser: AuthenticatedUser,
    @Query('problemId') problemId?: string,
    @Query('page') pageRaw?: string,
    @Query('limit') limitRaw?: string,
  ) {
    const page = Math.max(Number(pageRaw) || 1, 1);
    const limit = Math.min(Math.max(Number(limitRaw) || 20, 1), 50);

    const where = {
      userId: authUser.sub,
      ...(problemId ? { problemId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.submission.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          problem: { select: { id: true, code: true, title: true, difficulty: true } },
        },
      }),
      this.prisma.submission.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    };
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async getOne(@Param('id') id: string, @CurrentUser() authUser: AuthenticatedUser) {
    const submission = await this.prisma.submission.findUnique({
      where: { id },
      include: {
        problem: { select: { id: true, code: true, title: true, difficulty: true } },
      },
    });
    if (!submission) throw new NotFoundException('Submission not found.');
    if (submission.userId !== authUser.sub && authUser.role !== 'ADMIN') {
      throw new ForbiddenException('You cannot view another user submission.');
    }
    return submission;
  }

  @Get(':id/result')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async getResult(@Param('id') id: string, @CurrentUser() authUser: AuthenticatedUser) {
    const submission = await this.prisma.submission.findUnique({
      where: { id },
      include: {
        results: {
          include: {
            testCase: {
              select: { id: true, label: true, isHidden: true, input: true, expectedOutput: true, orderIndex: true },
            },
          },
          orderBy: { testCase: { orderIndex: 'asc' } },
        },
      },
    });

    if (!submission) throw new NotFoundException('Submission not found.');
    if (submission.userId !== authUser.sub && authUser.role !== 'ADMIN') {
      throw new ForbiddenException('You cannot view another user submission result.');
    }

    // Security: strip hidden test case inputs & expected outputs for non-admins!
    const safeResults = submission.results.map((res) => {
      if (res.testCase.isHidden && authUser.role !== 'ADMIN') {
        return {
          id: res.id,
          label: `Hidden Test Case`,
          isHidden: true,
          verdict: res.verdict,
          executionTimeMs: res.executionTimeMs,
          memoryUsageKb: res.memoryUsageKb,
        };
      }
      return {
        id: res.id,
        label: res.testCase.label,
        isHidden: res.testCase.isHidden,
        verdict: res.verdict,
        executionTimeMs: res.executionTimeMs,
        memoryUsageKb: res.memoryUsageKb,
        input: res.testCase.input,
        expectedOutput: res.testCase.expectedOutput,
        actualOutput: res.actualOutput,
        errorOutput: res.errorOutput,
      };
    });

    return {
      submissionId: submission.id,
      verdict: submission.verdict,
      passedCount: submission.passedCount,
      totalCount: submission.totalCount,
      executionTimeMs: submission.executionTimeMs,
      memoryUsageKb: submission.memoryUsageKb,
      compileOutput: submission.compileOutput,
      errorMessage: submission.errorMessage,
      xpAwarded: submission.xpAwarded,
      results: safeResults,
    };
  }

  /**
   * Internal webhook invoked strictly by apps/judge-worker with INTERNAL_JUDGE_TOKEN
   * to trigger Socket.IO live broadcasts without coupling the worker to Socket.IO.
   */
  @Post('internal/notify')
  notify(
    @Headers('x-judge-token') token: string | undefined,
    @Body() event: SubmissionStatusEvent,
  ) {
    const env = loadEnv();
    if (!token || !safeEqual(token, env.INTERNAL_JUDGE_TOKEN)) {
      throw new UnauthorizedException('Invalid internal judge token.');
    }

    this.realtime.emitSubmissionUpdated(event);
    if (event.verdict === 'ACCEPTED') {
      this.realtime.emitLeaderboardUpdated('GLOBAL');
      this.realtime.emitLeaderboardUpdated('WEEKLY');
      this.realtime.emitLeaderboardUpdated('MONTHLY');
      this.realtime.emitNotification(
        event.userId,
        'Accepted!',
        event.xpAwarded > 0
          ? `Solution accepted! +${event.xpAwarded} XP earned.`
          : 'Solution accepted!',
      );
    }
    return { delivered: true };
  }
}

@Module({
  controllers: [SubmissionsController],
})
export class SubmissionsModule {}
