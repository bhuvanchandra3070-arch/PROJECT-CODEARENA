import type {
  ContestItem,
  DailyChallenge,
  DeveloperProfileSummary,
  LeaderboardEntry,
  RatingPoint,
  RoadmapPhase,
  SkillMetric,
  SubmissionRecord,
} from '@/types/dashboard';

/**
 * PHASE 1 DEMO DATA
 * -----------------
 * Every record in this file is static sample data used strictly to render
 * and validate the Phase 1 UI before the NestJS + PostgreSQL backend (Phase 2)
 * and isolated execution engine (Phase 6) are built.
 */

export const DEMO_PROFILE: DeveloperProfileSummary = {
  handle: 'nova_dev',
  displayName: 'Alex Mercer',
  tier: 'Quantum Candidate',
  rating: 1942,
  maxRating: 1986,
  globalRank: 1284,
  totalParticipants: 48200,
  solvedTotal: 342,
  solvedByDifficulty: {
    Easy: { solved: 148, total: 220 },
    Medium: { solved: 152, total: 380 },
    Hard: { solved: 42, total: 190 },
  },
  streakDays: 23,
  acceptanceRate: 68.4,
  weeklyDeltaRating: 48,
  weeklyDeltaSolved: 9,
};

export const DEMO_RATING_HISTORY: RatingPoint[] = [
  { label: 'W1', contest: 'Warmup #12', rating: 1520, delta: 42 },
  { label: 'W2', contest: 'Weekly #39', rating: 1585, delta: 65 },
  { label: 'W3', contest: 'Biweekly #18', rating: 1561, delta: -24 },
  { label: 'W4', contest: 'Weekly #40', rating: 1644, delta: 83 },
  { label: 'W5', contest: 'Global Sprint', rating: 1712, delta: 68 },
  { label: 'W6', contest: 'Weekly #41', rating: 1698, delta: -14 },
  { label: 'W7', contest: 'Biweekly #19', rating: 1775, delta: 77 },
  { label: 'W8', contest: 'Graph Cup', rating: 1831, delta: 56 },
  { label: 'W9', contest: 'Weekly #42', rating: 1894, delta: 63 },
  { label: 'W10', contest: 'Cyber Arena #7', rating: 1942, delta: 48 },
];

export const DEMO_DAILY_CHALLENGE: DailyChallenge = {
  id: 'CA-418',
  title: 'Shortest Relay Path with Energy Budget',
  difficulty: 'Hard',
  topics: ['Graphs', 'Dijkstra', 'Bitmask DP'],
  points: 120,
  acceptancePercent: 34.7,
  timeLimitLabel: '2.0s',
  memoryLimitLabel: '256 MB',
};

export const DEMO_SUBMISSIONS: SubmissionRecord[] = [
  {
    id: 'sub-9041',
    problemId: 'CA-392',
    problemTitle: 'Subarray Sum Divisible by K',
    difficulty: 'Medium',
    language: 'C++',
    verdict: 'ACCEPTED',
    runtimeMs: 18,
    memoryMb: 14.2,
    submittedAt: '14 min ago',
  },
  {
    id: 'sub-9040',
    problemId: 'CA-418',
    problemTitle: 'Shortest Relay Path with Energy Budget',
    difficulty: 'Hard',
    language: 'Python',
    verdict: 'TIME_LIMIT_EXCEEDED',
    runtimeMs: null,
    memoryMb: 61.5,
    submittedAt: '48 min ago',
  },
  {
    id: 'sub-9039',
    problemId: 'CA-271',
    problemTitle: 'LRU Telemetry Cache',
    difficulty: 'Medium',
    language: 'TypeScript',
    verdict: 'ACCEPTED',
    runtimeMs: 42,
    memoryMb: 48.1,
    submittedAt: '2 hr ago',
  },
  {
    id: 'sub-9038',
    problemId: 'CA-114',
    problemTitle: 'Balanced Bracket Stream',
    difficulty: 'Easy',
    language: 'Java',
    verdict: 'WRONG_ANSWER',
    runtimeMs: 31,
    memoryMb: 41.0,
    submittedAt: 'Yesterday',
  },
  {
    id: 'sub-9037',
    problemId: 'CA-305',
    problemTitle: 'Minimum Spanning Fiber Grid',
    difficulty: 'Medium',
    language: 'C++',
    verdict: 'ACCEPTED',
    runtimeMs: 24,
    memoryMb: 19.7,
    submittedAt: 'Yesterday',
  },
];

export const DEMO_CONTESTS: ContestItem[] = [
  {
    id: 'cnt-43',
    title: 'CodeArena Weekly Round #43',
    division: 'Div 1 + Div 2',
    startsIn: 'Live · 01h 18m left',
    duration: '2h 00m',
    registeredCount: 4180,
    status: 'LIVE',
  },
  {
    id: 'cnt-44',
    title: 'Cyber Systems Biweekly #20',
    division: 'Rated (All Tiers)',
    startsIn: 'In 2d 06h',
    duration: '1h 45m',
    registeredCount: 2890,
    status: 'REGISTERING',
  },
  {
    id: 'cnt-45',
    title: 'Graph Theory Invitational',
    division: 'Rating ≥ 1600',
    startsIn: 'In 6d 14h',
    duration: '2h 30m',
    registeredCount: 1124,
    status: 'UPCOMING',
  },
];

export const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, handle: 'kuro_algo', countryCode: 'JP', rating: 2841, solved: 712, delta: 34 },
  { rank: 2, handle: 'elena_dp', countryCode: 'PL', rating: 2795, solved: 694, delta: 19 },
  { rank: 3, handle: 'arjun_cpp', countryCode: 'IN', rating: 2762, solved: 681, delta: 52 },
  { rank: 4, handle: 'mira_graphs', countryCode: 'DE', rating: 2718, solved: 658, delta: -8 },
  {
    rank: 1284,
    handle: 'nova_dev',
    countryCode: 'US',
    rating: 1942,
    solved: 342,
    delta: 48,
    isCurrentUser: true,
  },
];

export const DEMO_SKILLS: SkillMetric[] = [
  { topic: 'Arrays & Sliding Window', masteryPercent: 88, solved: 64, total: 73 },
  { topic: 'Trees & Graphs', masteryPercent: 74, solved: 52, total: 70 },
  { topic: 'Dynamic Programming', masteryPercent: 61, solved: 49, total: 80 },
  { topic: 'Binary Search & Greedy', masteryPercent: 82, solved: 45, total: 55 },
  { topic: 'Segment Trees & Bitmask', masteryPercent: 43, solved: 18, total: 42 },
];

/**
 * Deterministic 16-week (112 days) demo activity grid with intensity 0–4.
 * Generated with a pure formula (no Math.random) to avoid React hydration mismatches.
 */
export const DEMO_ACTIVITY_MATRIX: number[][] = Array.from({ length: 16 }, (_, weekIndex) =>
  Array.from({ length: 7 }, (_, dayIndex) => {
    const seed = (weekIndex * 17 + dayIndex * 13 + weekIndex * dayIndex) % 19;
    if (weekIndex >= 13 && dayIndex >= 3) return Math.min(4, (seed % 3) + 2);
    if (seed < 4) return 0;
    if (seed < 9) return 1;
    if (seed < 13) return 2;
    if (seed < 17) return 3;
    return 4;
  }),
);

export const PLATFORM_ROADMAP: RoadmapPhase[] = [
  {
    phase: 'Phase 1',
    title: 'Design System & Dashboard',
    summary: 'Monorepo foundation, futuristic landing page, and responsive developer dashboard.',
    status: 'active',
  },
  {
    phase: 'Phase 2',
    title: 'NestJS API & PostgreSQL',
    summary: 'Normalized Prisma schema, migrations, Redis connection, and modular API.',
    status: 'planned',
  },
  {
    phase: 'Phase 3',
    title: 'Auth & RBAC Security',
    summary: 'Argon2 hashing, JWT rotation, role-based access control, and rate limiting.',
    status: 'planned',
  },
  {
    phase: 'Phase 4',
    title: 'Problem Library',
    summary: 'Searchable, filterable problem catalog with constraints and hidden test suites.',
    status: 'planned',
  },
  {
    phase: 'Phase 5',
    title: 'Monaco Code Editor',
    summary: 'Multi-language editor with templates, shortcuts, and split problem workspace.',
    status: 'planned',
  },
  {
    phase: 'Phase 6',
    title: 'Isolated Judge Engine',
    summary: 'Sandboxed Docker workers for JS, Python, Java, and C++ with strict limits.',
    status: 'planned',
  },
];
