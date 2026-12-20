import 'dotenv/config';
import { PrismaClient, SubmissionVerdict } from '@prisma/client';
import { Worker } from 'bullmq';
import {
  JUDGE_QUEUE_NAME,
  type SubmissionJobPayload,
  type SubmissionStatusEvent,
} from '@codearena/shared';
import { executeWithDocker, executeWithJudge0 } from './sandbox-runner';
import { aggregateVerdict, computeNextStreak } from './verdict-evaluator';

const prisma = new PrismaClient();

const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';
const QUEUE_NAME = process.env.JUDGE_QUEUE_NAME ?? JUDGE_QUEUE_NAME;
const CONCURRENCY = Math.max(Number(process.env.JUDGE_CONCURRENCY) || 2, 1);
const JUDGE_ENGINE = process.env.JUDGE_ENGINE ?? 'docker';
const DOCKER_BIN = process.env.JUDGE_DOCKER_BIN ?? 'docker';
const JUDGE0_URL = process.env.JUDGE0_URL ?? '';
const JUDGE0_AUTH_TOKEN = process.env.JUDGE0_AUTH_TOKEN;
const MAX_OUTPUT_BYTES = Number(process.env.JUDGE_MAX_OUTPUT_BYTES) || 131_072;
const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';
const IS_PROD = process.env.NODE_ENV === 'production';
const INTERNAL_JUDGE_TOKEN =
  process.env.INTERNAL_JUDGE_TOKEN ??
  (IS_PROD ? '' : 'dev-only-internal-judge-token-change-in-prod');

if (
  IS_PROD &&
  (!INTERNAL_JUDGE_TOKEN ||
    INTERNAL_JUDGE_TOKEN.length < 32 ||
    INTERNAL_JUDGE_TOKEN.includes('dev-only') ||
    INTERNAL_JUDGE_TOKEN.includes('replace-with'))
) {
  throw new Error(
    'INTERNAL_JUDGE_TOKEN must be explicitly set to a random secret (>= 32 chars) in production.',
  );
}

async function notifyApi(event: SubmissionStatusEvent): Promise<void> {
  try {
    await fetch(`${API_INTERNAL_URL.replace(/\/$/, '')}/api/submissions/internal/notify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-judge-token': INTERNAL_JUDGE_TOKEN,
      },
      body: JSON.stringify(event),
    });
  } catch (err) {
    console.warn('[judge-worker] Failed to push socket event to API:', err instanceof Error ? err.message : err);
  }
}

async function evaluateAndUnlockAchievements(userId: string): Promise<void> {
  const [profile, submissionCount, existing, achievements] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.submission.count({ where: { userId, mode: 'SUBMIT' } }),
    prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } }),
    prisma.achievement.findMany(),
  ]);
  if (!profile) return;

  const unlockedSet = new Set(existing.map((e) => e.achievementId));

  for (const ach of achievements) {
    if (unlockedSet.has(ach.id)) continue;
    let qualifies = false;
    if (ach.ruleType === 'SOLVED_COUNT') qualifies = profile.solvedCount >= ach.threshold;
    else if (ach.ruleType === 'STREAK_DAYS') qualifies = profile.streakDays >= ach.threshold;
    else if (ach.ruleType === 'XP') qualifies = profile.xp >= ach.threshold;
    else if (ach.ruleType === 'RATING') qualifies = profile.rating >= ach.threshold;
    else if (ach.ruleType === 'SUBMISSION_COUNT') qualifies = submissionCount >= ach.threshold;

    if (qualifies) {
      await prisma.$transaction([
        prisma.userAchievement.create({ data: { userId, achievementId: ach.id } }),
        prisma.profile.update({
          where: { userId },
          data: { xp: { increment: ach.xpBonus } },
        }),
      ]);
    }
  }
}

async function processSubmissionJob(payload: SubmissionJobPayload): Promise<void> {
  const { submissionId, userId, problemId, contestId, language, code, mode, timeLimitMs, memoryLimitMb } =
    payload;

  await prisma.submission.update({
    where: { id: submissionId },
    data: { verdict: SubmissionVerdict.RUNNING },
  });

  await notifyApi({
    submissionId,
    userId,
    problemId,
    contestId,
    verdict: 'RUNNING',
    passedCount: 0,
    totalCount: 0,
    executionTimeMs: null,
    memoryUsageKb: null,
    errorMessage: null,
    xpAwarded: 0,
    updatedAt: new Date().toISOString(),
  });

  const problem = await prisma.problem.findUnique({
    where: { id: problemId },
    include: {
      testCases: {
        where: mode === 'RUN' ? { isHidden: false } : undefined,
        orderBy: { orderIndex: 'asc' },
      },
    },
  });

  if (!problem || problem.testCases.length === 0) {
    await prisma.submission.update({
      where: { id: submissionId },
      data: { verdict: SubmissionVerdict.INTERNAL_ERROR, errorMessage: 'Problem test cases missing.' },
    });
    return;
  }

  const execOutcome =
    JUDGE_ENGINE === 'judge0' && JUDGE0_URL
      ? await executeWithJudge0({
          judge0Url: JUDGE0_URL,
          authToken: JUDGE0_AUTH_TOKEN,
          language,
          code,
          timeLimitMs,
          memoryLimitMb,
          testCases: problem.testCases,
        })
      : await executeWithDocker({
          language,
          code,
          timeLimitMs,
          memoryLimitMb,
          testCases: problem.testCases,
          dockerBin: DOCKER_BIN,
          maxOutputBytes: MAX_OUTPUT_BYTES,
        });

  if (execOutcome.infraError) {
    await prisma.submission.update({
      where: { id: submissionId },
      data: {
        verdict: SubmissionVerdict.INTERNAL_ERROR,
        errorMessage: execOutcome.infraError,
      },
    });
    await notifyApi({
      submissionId,
      userId,
      problemId,
      contestId,
      verdict: 'INTERNAL_ERROR',
      passedCount: 0,
      totalCount: problem.testCases.length,
      executionTimeMs: null,
      memoryUsageKb: null,
      errorMessage: execOutcome.infraError,
      xpAwarded: 0,
      updatedAt: new Date().toISOString(),
    });
    return;
  }

  const passedCount = execOutcome.results.filter((r) => r.verdict === 'ACCEPTED').length;
  const totalCount = problem.testCases.length;
  const overallVerdict = aggregateVerdict(execOutcome.results.map((r) => r.verdict));
  const maxTimeMs = execOutcome.results.reduce((m, r) => Math.max(m, r.executionTimeMs ?? 0), 0) || null;
  const maxMemKb = execOutcome.results.reduce((m, r) => Math.max(m, r.memoryUsageKb ?? 0), 0) || null;

  let xpAwarded = 0;

  // Persist results atomically
  await prisma.$transaction(async (tx) => {
    for (const r of execOutcome.results) {
      await tx.submissionResult.upsert({
        where: { submissionId_testCaseId: { submissionId, testCaseId: r.testCaseId } },
        update: {
          verdict: r.verdict,
          executionTimeMs: r.executionTimeMs,
          memoryUsageKb: r.memoryUsageKb,
          actualOutput: r.actualOutput,
          errorOutput: r.errorOutput,
        },
        create: {
          submissionId,
          testCaseId: r.testCaseId,
          verdict: r.verdict,
          executionTimeMs: r.executionTimeMs,
          memoryUsageKb: r.memoryUsageKb,
          actualOutput: r.actualOutput,
          errorOutput: r.errorOutput,
        },
      });
    }

    if (mode === 'SUBMIT') {
      await tx.problem.update({
        where: { id: problemId },
        data: {
          submissionCount: { increment: 1 },
          ...(overallVerdict === 'ACCEPTED' ? { acceptedCount: { increment: 1 } } : {}),
        },
      });

      if (overallVerdict === 'ACCEPTED') {
        const priorAccepted = await tx.submission.count({
          where: {
            userId,
            problemId,
            mode: 'SUBMIT',
            verdict: 'ACCEPTED',
            id: { not: submissionId },
          },
        });

        if (priorAccepted === 0) {
          xpAwarded = problem.xpReward;
          const profile = await tx.profile.findUnique({ where: { userId } });
          if (profile) {
            const now = new Date();
            const nextStreak = computeNextStreak(profile.lastSolvedAt, profile.streakDays, now);
            const ratingBoost = problem.difficulty === 'HARD' ? 25 : problem.difficulty === 'MEDIUM' ? 14 : 7;
            await tx.profile.update({
              where: { userId },
              data: {
                xp: { increment: xpAwarded },
                solvedCount: { increment: 1 },
                rating: { increment: ratingBoost },
                maxRating: Math.max(profile.maxRating, profile.rating + ratingBoost),
                streakDays: nextStreak,
                longestStreak: Math.max(profile.longestStreak, nextStreak),
                lastSolvedAt: now,
              },
            });
          }
        }

        if (contestId) {
          const cp = await tx.contestProblem.findUnique({
            where: { contestId_problemId: { contestId, problemId } },
          });
          if (cp && priorAccepted === 0) {
            const contest = await tx.contest.findUnique({ where: { id: contestId } });
            const penalty = contest
              ? Math.max(0, Math.round((Date.now() - contest.startTime.getTime()) / 60_000))
              : 0;
            await tx.contestParticipant.upsert({
              where: { contestId_userId: { contestId, userId } },
              update: {
                score: { increment: cp.points },
                solvedCount: { increment: 1 },
                penaltyMinutes: { increment: penalty },
                lastAcceptedAt: new Date(),
              },
              create: {
                contestId,
                userId,
                score: cp.points,
                solvedCount: 1,
                penaltyMinutes: penalty,
                lastAcceptedAt: new Date(),
              },
            });
          }
        }
      }
    }

    await tx.submission.update({
      where: { id: submissionId },
      data: {
        verdict: overallVerdict,
        passedCount,
        totalCount,
        executionTimeMs: maxTimeMs,
        memoryUsageKb: maxMemKb,
        compileOutput: execOutcome.compileOutput,
        xpAwarded,
      },
    });
  });

  if (mode === 'SUBMIT' && overallVerdict === 'ACCEPTED') {
    await evaluateAndUnlockAchievements(userId);
  }

  await notifyApi({
    submissionId,
    userId,
    problemId,
    contestId,
    verdict: overallVerdict,
    passedCount,
    totalCount,
    executionTimeMs: maxTimeMs,
    memoryUsageKb: maxMemKb,
    errorMessage: execOutcome.compileOutput,
    xpAwarded,
    updatedAt: new Date().toISOString(),
  });
}

const redisUrl = new URL(REDIS_URL);

const worker = new Worker<SubmissionJobPayload>(
  QUEUE_NAME,
  async (job) => {
    await processSubmissionJob(job.data);
  },
  {
    connection: {
      host: redisUrl.hostname,
      port: Number(redisUrl.port || 6379),
      password: redisUrl.password || undefined,
      maxRetriesPerRequest: null,
    },
    concurrency: CONCURRENCY,
  },
);

worker.on('completed', (job) => {
  console.log(`[judge-worker] Completed submission ${job.data.submissionId}`);
});

worker.on('failed', (job, err) => {
  console.error(`[judge-worker] Failed job ${job?.id}: ${err.message}`);
});

console.log(
  `[judge-worker] Listening on queue "${QUEUE_NAME}" (engine=${JUDGE_ENGINE}, concurrency=${CONCURRENCY})`,
);

process.on('SIGTERM', async () => {
  await worker.close();
  await prisma.$disconnect();
  process.exit(0);
});
