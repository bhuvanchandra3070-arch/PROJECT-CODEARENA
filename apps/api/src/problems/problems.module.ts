import {
  Body,
  Controller,
  Delete,
  Get,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Prisma, ProblemDifficulty, ProgrammingLanguage } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { JwtAuthGuard, OptionalJwtAuthGuard, RolesGuard } from '../auth/auth.guards';
import { AuthenticatedUser, CurrentUser, Roles } from '../common/decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.module';

class TestCaseInputDto {
  @ApiProperty() @IsString() label: string;
  @ApiProperty() @IsString() input: string;
  @ApiProperty() @IsString() expectedOutput: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isHidden?: boolean;
}

export class CreateProblemDto {
  @ApiProperty() @IsString() code: string;
  @ApiProperty() @IsString() slug: string;
  @ApiProperty() @IsString() title: string;
  @ApiProperty() @IsString() summary: string;
  @ApiProperty() @IsString() description: string;
  @ApiProperty({ enum: ProblemDifficulty }) @IsEnum(ProblemDifficulty) difficulty: ProblemDifficulty;
  @ApiProperty() @IsString() inputFormat: string;
  @ApiProperty() @IsString() outputFormat: string;
  @ApiProperty() @IsArray() @IsString({ each: true }) constraints: string[];
  @ApiProperty() examplesJson: Prisma.InputJsonValue;
  @ApiProperty() @IsArray() @IsString({ each: true }) tags: string[];
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsEnum(ProgrammingLanguage, { each: true })
  supportedLanguages?: ProgrammingLanguage[];
  @ApiProperty() starterCodeJson: Prisma.InputJsonValue;
  @ApiPropertyOptional() @IsOptional() @IsString() editorial?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(200) @Max(10000) timeLimitMs?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(64) @Max(1024) memoryLimitMb?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(10) @Max(1000) xpReward?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPublished?: boolean;
  @ApiProperty({ type: [TestCaseInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TestCaseInputDto)
  testCases: TestCaseInputDto[];
}

export class UpdateProblemDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() summary?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ enum: ProblemDifficulty })
  @IsOptional()
  @IsEnum(ProblemDifficulty)
  difficulty?: ProblemDifficulty;
  @ApiPropertyOptional() @IsOptional() @IsString() editorial?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPublished?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(10) @Max(1000) xpReward?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(200) @Max(10000) timeLimitMs?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(64) @Max(1024) memoryLimitMb?: number;
}

@ApiTags('Problems')
@Controller('problems')
export class ProblemsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('stats/platform')
  async getPlatformStats() {
    const [usersCount, problemsCount, submissionsCount, contestsCount] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.problem.count({ where: { isPublished: true } }),
      this.prisma.submission.count(),
      this.prisma.contest.count({ where: { isPublished: true } }),
    ]);

    return {
      totalUsers: usersCount,
      totalProblems: problemsCount,
      totalSubmissions: submissionsCount,
      totalContests: contestsCount,
    };
  }

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  async list(
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Query('search') search?: string,
    @Query('difficulty') difficulty?: string,
    @Query('tag') tag?: string,
    @Query('status') status?: string,
    @Query('sort') sort?: string,
    @Query('page') pageRaw?: string,
    @Query('limit') limitRaw?: string,
  ) {
    const page = Math.max(Number(pageRaw) || 1, 1);
    const limit = Math.min(Math.max(Number(limitRaw) || 12, 1), 50);

    const where: Prisma.ProblemWhereInput = { isPublished: true };
    if (difficulty && ['EASY', 'MEDIUM', 'HARD'].includes(difficulty.toUpperCase())) {
      where.difficulty = difficulty.toUpperCase() as ProblemDifficulty;
    }
    if (tag && tag !== 'All') {
      where.tags = { has: tag };
    }
    if (search?.trim()) {
      const q = search.trim();
      where.OR = [
        { code: { contains: q, mode: 'insensitive' } },
        { title: { contains: q, mode: 'insensitive' } },
        { summary: { contains: q, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.ProblemOrderByWithRelationInput =
      sort === 'submissions_desc'
        ? { submissionCount: 'desc' }
        : sort === 'xp_desc'
          ? { xpReward: 'desc' }
          : sort === 'difficulty'
            ? { difficulty: 'asc' }
            : { code: 'asc' };

    const [items, total, allTagsRows] = await Promise.all([
      this.prisma.problem.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          code: true,
          slug: true,
          title: true,
          summary: true,
          difficulty: true,
          tags: true,
          xpReward: true,
          timeLimitMs: true,
          memoryLimitMb: true,
          submissionCount: true,
          acceptedCount: true,
          supportedLanguages: true,
        },
      }),
      this.prisma.problem.count({ where }),
      this.prisma.problem.findMany({ where: { isPublished: true }, select: { tags: true } }),
    ]);

    let solvedSet = new Set<string>();
    let attemptedSet = new Set<string>();
    if (authUser) {
      const userSubs = await this.prisma.submission.findMany({
        where: { userId: authUser.sub, mode: 'SUBMIT' },
        select: { problemId: true, verdict: true },
      });
      for (const s of userSubs) {
        if (s.verdict === 'ACCEPTED') solvedSet.add(s.problemId);
        else attemptedSet.add(s.problemId);
      }
    }

    const mapped = items
      .map((item) => {
        const userStatus = solvedSet.has(item.id)
          ? 'SOLVED'
          : attemptedSet.has(item.id)
            ? 'ATTEMPTED'
            : 'TODO';
        const acceptanceRate =
          item.submissionCount > 0
            ? Math.round((item.acceptedCount / item.submissionCount) * 1000) / 10
            : 0;
        return { ...item, userStatus, acceptanceRate };
      })
      .filter((item) => {
        if (!status || status === 'ALL') return true;
        return item.userStatus === status.toUpperCase();
      });

    const uniqueTags = Array.from(new Set(allTagsRows.flatMap((r) => r.tags))).sort();

    return {
      items: mapped,
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      availableTags: uniqueTags,
    };
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  async getOne(
    @Param('id') id: string,
    @CurrentUser() authUser: AuthenticatedUser | undefined,
  ) {
    const problem = await this.prisma.problem.findFirst({
      where: {
        OR: [{ id }, { code: id.toUpperCase() }, { slug: id.toLowerCase() }],
      },
      include: {
        // Security: NEVER expose hidden test cases or expected outputs to non-admin users!
        testCases: {
          where: { isHidden: false },
          orderBy: { orderIndex: 'asc' },
          select: { id: true, label: true, input: true, expectedOutput: true, orderIndex: true },
        },
        _count: { select: { testCases: true } },
      },
    });

    if (!problem || (!problem.isPublished && authUser?.role !== 'ADMIN')) {
      throw new NotFoundException('Problem not found.');
    }

    const hiddenTestCount = Math.max(problem._count.testCases - problem.testCases.length, 0);
    let userStatus: 'SOLVED' | 'ATTEMPTED' | 'TODO' = 'TODO';

    if (authUser) {
      const accepted = await this.prisma.submission.findFirst({
        where: { userId: authUser.sub, problemId: problem.id, verdict: 'ACCEPTED', mode: 'SUBMIT' },
        select: { id: true },
      });
      if (accepted) userStatus = 'SOLVED';
      else {
        const attempted = await this.prisma.submission.findFirst({
          where: { userId: authUser.sub, problemId: problem.id, mode: 'SUBMIT' },
          select: { id: true },
        });
        if (attempted) userStatus = 'ATTEMPTED';
      }
    }

    return {
      id: problem.id,
      code: problem.code,
      slug: problem.slug,
      title: problem.title,
      summary: problem.summary,
      description: problem.description,
      difficulty: problem.difficulty,
      inputFormat: problem.inputFormat,
      outputFormat: problem.outputFormat,
      constraints: problem.constraints,
      examples: problem.examplesJson,
      tags: problem.tags,
      supportedLanguages: problem.supportedLanguages,
      starterCode: problem.starterCodeJson,
      editorial: problem.editorial,
      timeLimitMs: problem.timeLimitMs,
      memoryLimitMb: problem.memoryLimitMb,
      xpReward: problem.xpReward,
      submissionCount: problem.submissionCount,
      acceptedCount: problem.acceptedCount,
      acceptanceRate:
        problem.submissionCount > 0
          ? Math.round((problem.acceptedCount / problem.submissionCount) * 1000) / 10
          : 0,
      publicTestCases: problem.testCases,
      hiddenTestCount,
      userStatus,
    };
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() dto: CreateProblemDto, @CurrentUser() user: AuthenticatedUser) {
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

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(@Param('id') id: string, @Body() dto: UpdateProblemDto) {
    return this.prisma.problem.update({
      where: { id },
      data: dto,
    });
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async remove(@Param('id') id: string) {
    await this.prisma.problem.delete({ where: { id } });
    return { deleted: true, id };
  }
}

@Module({
  controllers: [ProblemsController],
})
export class ProblemsModule {}
