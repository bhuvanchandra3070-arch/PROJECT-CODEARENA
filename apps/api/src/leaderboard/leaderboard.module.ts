import { Controller, Get, Module, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OptionalJwtAuthGuard } from '../auth/auth.guards';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.module';

@ApiTags('Leaderboard')
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  async global(
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Query('page') pageRaw?: string,
    @Query('limit') limitRaw?: string,
  ) {
    const page = Math.max(Number(pageRaw) || 1, 1);
    const limit = Math.min(Math.max(Number(limitRaw) || 20, 1), 100);

    const [profiles, total] = await Promise.all([
      this.prisma.profile.findMany({
        orderBy: [{ xp: 'desc' }, { rating: 'desc' }, { solvedCount: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, username: true } },
        },
      }),
      this.prisma.profile.count(),
    ]);

    return {
      period: 'GLOBAL',
      items: profiles.map((p, idx) => ({
        rank: (page - 1) * limit + idx + 1,
        userId: p.userId,
        username: p.user.username,
        displayName: p.displayName,
        countryCode: p.countryCode,
        rating: p.rating,
        xp: p.xp,
        solvedCount: p.solvedCount,
        streakDays: p.streakDays,
        isCurrentUser: authUser?.sub === p.userId,
      })),
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    };
  }

  private async periodRanking(
    days: number,
    period: 'WEEKLY' | 'MONTHLY',
    authUser?: AuthenticatedUser,
  ) {
    const since = new Date(Date.now() - days * 86_400_000);
    const accepted = await this.prisma.submission.findMany({
      where: {
        verdict: 'ACCEPTED',
        mode: 'SUBMIT',
        createdAt: { gte: since },
      },
      select: {
        userId: true,
        xpAwarded: true,
        problemId: true,
        user: {
          select: {
            username: true,
            profile: {
              select: { displayName: true, countryCode: true, rating: true, streakDays: true },
            },
          },
        },
      },
    });

    const map = new Map<
      string,
      {
        userId: string;
        username: string;
        displayName: string;
        countryCode: string;
        rating: number;
        streakDays: number;
        xp: number;
        solvedIds: Set<string>;
      }
    >();

    for (const s of accepted) {
      let entry = map.get(s.userId);
      if (!entry) {
        entry = {
          userId: s.userId,
          username: s.user.username,
          displayName: s.user.profile?.displayName ?? s.user.username,
          countryCode: s.user.profile?.countryCode ?? 'US',
          rating: s.user.profile?.rating ?? 1200,
          streakDays: s.user.profile?.streakDays ?? 0,
          xp: 0,
          solvedIds: new Set<string>(),
        };
        map.set(s.userId, entry);
      }
      entry.xp += s.xpAwarded;
      entry.solvedIds.add(s.problemId);
    }

    const sorted = [...map.values()].sort(
      (a, b) => b.xp - a.xp || b.solvedIds.size - a.solvedIds.size || b.rating - a.rating,
    );

    return {
      period,
      items: sorted.slice(0, 100).map((row, idx) => ({
        rank: idx + 1,
        userId: row.userId,
        username: row.username,
        displayName: row.displayName,
        countryCode: row.countryCode,
        rating: row.rating,
        xp: row.xp,
        solvedCount: row.solvedIds.size,
        streakDays: row.streakDays,
        isCurrentUser: authUser?.sub === row.userId,
      })),
      total: sorted.length,
      page: 1,
      limit: 100,
      totalPages: 1,
    };
  }

  @Get('weekly')
  @UseGuards(OptionalJwtAuthGuard)
  weekly(@CurrentUser() authUser: AuthenticatedUser | undefined) {
    return this.periodRanking(7, 'WEEKLY', authUser);
  }

  @Get('monthly')
  @UseGuards(OptionalJwtAuthGuard)
  monthly(@CurrentUser() authUser: AuthenticatedUser | undefined) {
    return this.periodRanking(30, 'MONTHLY', authUser);
  }
}

@Module({
  controllers: [LeaderboardController],
})
export class LeaderboardModule {}
