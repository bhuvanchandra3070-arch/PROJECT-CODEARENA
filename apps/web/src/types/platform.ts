import type { Difficulty, SupportedLanguage } from '@/types/dashboard';

export type ProblemStatus = 'Solved' | 'Attempted' | 'Todo';

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface ProblemTestCase {
  id: string;
  label: string;
  input: string;
  expectedOutput: string;
}

export interface ProblemRecord {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  acceptanceRate: number;
  submissionCount: number;
  status: ProblemStatus;
  xpReward: number;
  timeLimitLabel: string;
  memoryLimitLabel: string;
  summary: string;
  description: string;
  constraints: string[];
  examples: ProblemExample[];
  testCases: ProblemTestCase[];
  starterCode: Record<SupportedLanguage, string>;
}

export type ContestCategory = 'active' | 'upcoming' | 'past';

export interface ContestDetail {
  id: string;
  title: string;
  division: string;
  category: ContestCategory;
  startsAtIso: string;
  endsAtIso: string;
  duration: string;
  registeredCount: number;
  problemCount: number;
  prizeXp: number;
  description: string;
  topStandings: {
    rank: number;
    handle: string;
    score: number;
    penaltyMinutes: number;
    ratingDelta: number;
  }[];
  userRank?: number;
  userDelta?: number;
}

export type RankingWindow = 'global' | 'weekly' | 'monthly';

export interface RankedPlayer {
  rank: number;
  handle: string;
  displayName: string;
  initials: string;
  countryCode: string;
  tier: string;
  rating: number;
  xp: number;
  solved: number;
  streakDays: number;
  delta: number;
  accentColor: string;
  isCurrentUser?: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  unlocked: boolean;
  progressPercent: number;
  unlockedAt?: string;
  iconName:
    | 'Zap'
    | 'Flame'
    | 'Trophy'
    | 'Cpu'
    | 'Shield'
    | 'Star'
    | 'Target'
    | 'Crown';
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  handle: string;
  quote: string;
  rating: number;
}

export interface WeeklyActivityPoint {
  day: string;
  solved: number;
  xp: number;
}
