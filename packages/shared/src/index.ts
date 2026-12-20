export type UserRole = 'USER' | 'ADMIN';

export type ProblemDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type ProgrammingLanguage = 'PYTHON' | 'CPP' | 'JAVA';

export type SubmissionMode = 'RUN' | 'SUBMIT';

export type SubmissionVerdict =
  | 'PENDING'
  | 'RUNNING'
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR'
  | 'INTERNAL_ERROR';

export type ContestCategory = 'UPCOMING' | 'ACTIVE' | 'PAST';

export type LeaderboardPeriod = 'GLOBAL' | 'WEEKLY' | 'MONTHLY';

export interface LanguageSpec {
  id: ProgrammingLanguage;
  label: string;
  monacoId: string;
  extension: string;
  fileName: string;
  judge0LanguageId: number;
  dockerImage: string;
}

export const SUPPORTED_LANGUAGES: Record<ProgrammingLanguage, LanguageSpec> = {
  PYTHON: {
    id: 'PYTHON',
    label: 'Python 3',
    monacoId: 'python',
    extension: 'py',
    fileName: 'solution.py',
    judge0LanguageId: 71,
    dockerImage: 'codearena/judge-python:latest',
  },
  CPP: {
    id: 'CPP',
    label: 'C++20',
    monacoId: 'cpp',
    extension: 'cpp',
    fileName: 'solution.cpp',
    judge0LanguageId: 54,
    dockerImage: 'codearena/judge-cpp:latest',
  },
  JAVA: {
    id: 'JAVA',
    label: 'Java 21',
    monacoId: 'java',
    extension: 'java',
    fileName: 'Main.java',
    judge0LanguageId: 62,
    dockerImage: 'codearena/judge-java:latest',
  },
};

export const LANGUAGE_LIST: LanguageSpec[] = [
  SUPPORTED_LANGUAGES.PYTHON,
  SUPPORTED_LANGUAGES.CPP,
  SUPPORTED_LANGUAGES.JAVA,
];

export const VERDICT_LABELS: Record<SubmissionVerdict, string> = {
  PENDING: 'Pending',
  RUNNING: 'Running',
  ACCEPTED: 'Accepted',
  WRONG_ANSWER: 'Wrong Answer',
  TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
  MEMORY_LIMIT_EXCEEDED: 'Memory Limit Exceeded',
  COMPILATION_ERROR: 'Compilation Error',
  RUNTIME_ERROR: 'Runtime Error',
  INTERNAL_ERROR: 'Internal Error',
};

export const DIFFICULTY_XP: Record<ProblemDifficulty, number> = {
  EASY: 40,
  MEDIUM: 80,
  HARD: 130,
};

export const JUDGE_QUEUE_NAME = 'code-submissions';

export interface SubmissionJobPayload {
  submissionId: string;
  userId: string;
  problemId: string;
  contestId: string | null;
  language: ProgrammingLanguage;
  code: string;
  mode: SubmissionMode;
  timeLimitMs: number;
  memoryLimitMb: number;
}

export interface SubmissionStatusEvent {
  submissionId: string;
  userId: string;
  problemId: string;
  contestId: string | null;
  verdict: SubmissionVerdict;
  passedCount: number;
  totalCount: number;
  executionTimeMs: number | null;
  memoryUsageKb: number | null;
  errorMessage: string | null;
  xpAwarded: number;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiErrorShape {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

export const SOCKET_EVENTS = {
  SUBMISSION_UPDATED: 'submission:updated',
  LEADERBOARD_UPDATED: 'leaderboard:updated',
  CONTEST_STANDINGS: 'contest:standings',
  CONTEST_ANNOUNCEMENT: 'contest:announcement',
  NOTIFICATION: 'notification',
} as const;
