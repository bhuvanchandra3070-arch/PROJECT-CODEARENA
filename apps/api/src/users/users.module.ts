import { Body, Controller, Get, Module, NotFoundException, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';
import { JwtAuthGuard } from '../auth/auth.guards';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.module';

class UpdateProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  displayName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(320)
  bio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(4)
  countryCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  avatarUrl?: string;
}

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async getMe(@CurrentUser() authUser: AuthenticatedUser) {
    const user = await this.prisma.user.findUnique({
      where: { id: authUser.sub },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        isEmailVerified: true,
        createdAt: true,
        profile: true,
        userAchievements: {
          include: { achievement: true },
          orderBy: { unlockedAt: 'desc' },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  @Patch('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async updateMe(
    @CurrentUser() authUser: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    const profile = await this.prisma.profile.update({
      where: { userId: authUser.sub },
      data: {
        ...(dto.displayName !== undefined ? { displayName: dto.displayName.trim() } : {}),
        ...(dto.bio !== undefined ? { bio: dto.bio.trim() } : {}),
        ...(dto.location !== undefined ? { location: dto.location.trim() } : {}),
        ...(dto.countryCode !== undefined
          ? { countryCode: dto.countryCode.trim().toUpperCase() }
          : {}),
        ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl.trim() } : {}),
      },
    });
    return { profile };
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ id }, { username: id.toLowerCase() }] },
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true,
        profile: true,
        userAchievements: {
          include: { achievement: true },
          orderBy: { unlockedAt: 'desc' },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  @Get(':id/statistics')
  async getStatistics(@Param('id') id: string) {
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ id }, { username: id.toLowerCase() }] },
      include: { profile: true },
    });
    if (!user) throw new NotFoundException('User not found.');

    const [totalSubmissions, acceptedSubmissions, acceptedByProblem, totalByDiff, achievements, allAchievements] =
      await Promise.all([
        this.prisma.submission.count({ where: { userId: user.id, mode: 'SUBMIT' } }),
        this.prisma.submission.count({
          where: { userId: user.id, mode: 'SUBMIT', verdict: 'ACCEPTED' },
        }),
        this.prisma.submission.findMany({
          where: { userId: user.id, mode: 'SUBMIT', verdict: 'ACCEPTED' },
          distinct: ['problemId'],
          select: { problem: { select: { difficulty: true, tags: true } } },
        }),
        this.prisma.problem.groupBy({
          by: ['difficulty'],
          where: { isPublished: true },
          _count: true,
        }),
        this.prisma.userAchievement.findMany({
          where: { userId: user.id },
          include: { achievement: true },
        }),
        this.prisma.achievement.findMany({ orderBy: { threshold: 'asc' } }),
      ]);

    const solvedByDifficulty = { EASY: 0, MEDIUM: 0, HARD: 0 };
    const topicMap = new Map<string, number>();

    for (const row of acceptedByProblem) {
      solvedByDifficulty[row.problem.difficulty] += 1;
      for (const tag of row.problem.tags) {
        topicMap.set(tag, (topicMap.get(tag) ?? 0) + 1);
      }
    }

    const totalProblemsByDifficulty = { EASY: 0, MEDIUM: 0, HARD: 0 };
    for (const row of totalByDiff) {
      totalProblemsByDifficulty[row.difficulty] = row._count;
    }

    const globalRank =
      (await this.prisma.profile.count({
        where: {
          OR: [
            { xp: { gt: user.profile?.xp ?? 0 } },
            { xp: user.profile?.xp ?? 0, rating: { gt: user.profile?.rating ?? 1200 } },
          ],
        },
      })) + 1;

    // 16-week activity counts
    const since = new Date(Date.now() - 112 * 24 * 60 * 60 * 1000);
    const recentSubs = await this.prisma.submission.findMany({
      where: { userId: user.id, createdAt: { gte: since } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const dailyCounts: Record<string, number> = {};
    for (const s of recentSubs) {
      const key = s.createdAt.toISOString().slice(0, 10);
      dailyCounts[key] = (dailyCounts[key] ?? 0) + 1;
    }

    // Weekly (last 7 days)
    const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86_400_000);
      const iso = d.toISOString().slice(0, 10);
      return {
        date: iso,
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        count: dailyCounts[iso] ?? 0,
      };
    });

    return {
      userId: user.id,
      username: user.username,
      profile: user.profile,
      globalRank,
      totalSubmissions,
      acceptedSubmissions,
      acceptanceRate:
        totalSubmissions > 0
          ? Math.round((acceptedSubmissions / totalSubmissions) * 1000) / 10
          : 0,
      solvedByDifficulty,
      totalProblemsByDifficulty,
      topics: [...topicMap.entries()].map(([topic, solved]) => ({ topic, solved })),
      weeklyActivity,
      dailyCounts,
      achievements: allAchievements.map((ach) => {
        const unlocked = achievements.find((ua) => ua.achievementId === ach.id);
        return {
          ...ach,
          unlocked: Boolean(unlocked),
          unlockedAt: unlocked?.unlockedAt ?? null,
        };
      }),
    };
  }
}

@Module({
  controllers: [UsersController],
})
export class UsersModule {}
