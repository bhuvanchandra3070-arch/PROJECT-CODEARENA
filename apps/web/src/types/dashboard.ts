export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type Verdict =
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR';

export type SupportedLanguage = 'TypeScript' | 'Python' | 'Java' | 'C++';

export interface DeveloperProfileSummary {
  handle: string;
  displayName: string;
  tier: string;
  rating: number;
  maxRating: number;
  globalRank: number;
  totalParticipants: number;
  solvedTotal: number;
  solvedByDifficulty: Record<Difficulty, { solved: number; total: number }>;
  streakDays: number;
  acceptanceRate: number;
  weeklyDeltaRating: number;
  weeklyDeltaSolved: number;
}

export interface RatingPoint {
  label: string;
  contest: string;
  rating: number;
  delta: number;
}

export interface SubmissionRecord {
  id: string;
  problemId: string;
  problemTitle: string;
  difficulty: Difficulty;
  language: SupportedLanguage;
  verdict: Verdict;
  runtimeMs: number | null;
  memoryMb: number | null;
  submittedAt: string;
}

export interface ContestItem {
  id: string;
  title: string;
  division: string;
  startsIn: string;
  duration: string;
  registeredCount: number;
  status: 'LIVE' | 'UPCOMING' | 'REGISTERING';
}

export interface LeaderboardEntry {
  rank: number;
  handle: string;
  countryCode: string;
  rating: number;
  solved: number;
  delta: number;
  isCurrentUser?: boolean;
}

export interface SkillMetric {
  topic: string;
  masteryPercent: number;
  solved: number;
  total: number;
}

export interface DailyChallenge {
  id: string;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  points: number;
  acceptancePercent: number;
  timeLimitLabel: string;
  memoryLimitLabel: string;
}

export interface NavItem {
  label: string;
  href?: string;
  phase?: string;
  description: string;
  iconName:
    | 'LayoutDashboard'
    | 'Code2'
    | 'Trophy'
    | 'BarChart3'
    | 'History'
    | 'Award'
    | 'User'
    | 'ShieldCheck';
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  summary: string;
  status: 'active' | 'planned';
}
