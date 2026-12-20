import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsArray, IsDateString, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { JwtAuthGuard, OptionalJwtAuthGuard, RolesGuard } from '../auth/auth.guards';
import { AuthenticatedUser, CurrentUser, Roles } from '../common/decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.module';

export class CreateContestDto {
  @ApiProperty() @IsString() slug: string;
  @ApiProperty() @IsString() title: string;
  @ApiProperty() @IsString() division: string;
  @ApiProperty() @IsString() description: string;
  @ApiProperty() @IsDateString() startTime: string;
  @ApiProperty() @IsDateString() endTime: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(100) prizeXp?: number;
  @ApiProperty() @IsArray() @IsString({ each: true }) problemIds: string[];
}

function classifyContest(startTime: Date, endTime: Date): 'ACTIVE' | 'UPCOMING' | 'PAST' {
  const now = Date.now();
  if (now >= startTime.getTime() && now <= endTime.getTime()) return 'ACTIVE';
  if (now < startTime.getTime()) return 'UPCOMING';
  return 'PAST';
}

@ApiTags('Contests')
@Controller('contests')
export class ContestsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  async list(
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Query('category') category?: string,
  ) {
    const contests = await this.prisma.contest.findMany({
      where: { isPublished: true },
      orderBy: { startTime: 'desc' },
      include: {
        _count: { select: { participants: true, problems: true } },
        participants: authUser
          ? { where: { userId: authUser.sub }, select: { id: true, score: true, solvedCount: true } }
          : false,
      },
    });

    const mapped = contests.map((c) => {
      const cat = classifyContest(c.startTime, c.endTime);
      const userParticipation = Array.isArray(c.participants) ? c.participants[0] : undefined;
      return {
        id: c.id,
        slug: c.slug,
        title: c.title,
        division: c.division,
        description: c.description,
        category: cat,
        startTime: c.startTime,
        endTime: c.endTime,
        durationMinutes: c.durationMinutes,
        prizeXp: c.prizeXp,
        registeredCount: c._count.participants,
        problemCount: c._count.problems,
        isRegistered: Boolean(userParticipation),
        userScore: userParticipation?.score ?? 0,
      };
    });

    if (category && ['ACTIVE', 'UPCOMING', 'PAST'].includes(category.toUpperCase())) {
      return { items: mapped.filter((c) => c.category === category.toUpperCase()) };
    }
    return { items: mapped };
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  async getOne(
    @Param('id') id: string,
    @CurrentUser() authUser: AuthenticatedUser | undefined,
  ) {
    const contest = await this.prisma.contest.findFirst({
      where: { OR: [{ id }, { slug: id.toLowerCase() }] },
      include: {
        problems: {
          orderBy: { orderIndex: 'asc' },
          include: {
            problem: {
              select: {
                id: true,
                code: true,
                title: true,
                difficulty: true,
                tags: true,
                xpReward: true,
              },
            },
          },
        },
        _count: { select: { participants: true } },
      },
    });
    if (!contest) throw new NotFoundException('Contest not found.');

    const participation = authUser
      ? await this.prisma.contestParticipant.findUnique({
          where: { contestId_userId: { contestId: contest.id, userId: authUser.sub } },
        })
      : null;

    return {
      id: contest.id,
      slug: contest.slug,
      title: contest.title,
      division: contest.division,
      description: contest.description,
      category: classifyContest(contest.startTime, contest.endTime),
      startTime: contest.startTime,
      endTime: contest.endTime,
      durationMinutes: contest.durationMinutes,
      prizeXp: contest.prizeXp,
      registeredCount: contest._count.participants,
      isRegistered: Boolean(participation),
      problems: contest.problems.map((cp) => ({
        orderIndex: cp.orderIndex,
        points: cp.points,
        ...cp.problem,
      })),
    };
  }

  @Post(':id/register')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async register(@Param('id') id: string, @CurrentUser() authUser: AuthenticatedUser) {
    const contest = await this.prisma.contest.findUnique({ where: { id } });
    if (!contest) throw new NotFoundException('Contest not found.');

    if (contest.endTime.getTime() < Date.now()) {
      throw new BadRequestException('Cannot register for a contest that has already ended.');
    }

    const participant = await this.prisma.contestParticipant.upsert({
      where: { contestId_userId: { contestId: contest.id, userId: authUser.sub } },
      update: {},
      create: { contestId: contest.id, userId: authUser.sub },
    });

    return { registered: true, participant };
  }

  @Get(':id/leaderboard')
  async leaderboard(@Param('id') id: string) {
    const contest = await this.prisma.contest.findUnique({ where: { id } });
    if (!contest) throw new NotFoundException('Contest not found.');

    const rows = await this.prisma.contestParticipant.findMany({
      where: { contestId: contest.id },
      orderBy: [{ score: 'desc' }, { penaltyMinutes: 'asc' }, { registeredAt: 'asc' }],
      take: 100,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            profile: { select: { displayName: true, countryCode: true, rating: true } },
          },
        },
      },
    });

    return {
      contestId: contest.id,
      items: rows.map((row, idx) => ({
        rank: idx + 1,
        userId: row.userId,
        username: row.user.username,
        displayName: row.user.profile?.displayName ?? row.user.username,
        countryCode: row.user.profile?.countryCode ?? 'US',
        score: row.score,
        solvedCount: row.solvedCount,
        penaltyMinutes: row.penaltyMinutes,
        ratingDelta: row.ratingDelta,
      })),
    };
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() dto: CreateContestDto, @CurrentUser() user: AuthenticatedUser) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);
    if (end <= start) {
      throw new BadRequestException('Contest endTime must be after startTime.');
    }
    const durationMinutes = Math.round((end.getTime() - start.getTime()) / 60_000);

    return this.prisma.contest.create({
      data: {
        slug: dto.slug.trim().toLowerCase(),
        title: dto.title.trim(),
        division: dto.division.trim(),
        description: dto.description,
        startTime: start,
        endTime: end,
        durationMinutes,
        prizeXp: dto.prizeXp ?? 1000,
        createdById: user.sub,
        problems: {
          create: dto.problemIds.map((problemId, index) => ({
            problemId,
            orderIndex: index,
            points: (index + 1) * 100,
          })),
        },
      },
    });
  }
}

@Module({
  controllers: [ContestsController],
})
export class ContestsModule {}
