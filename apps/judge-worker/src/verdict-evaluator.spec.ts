import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  aggregateVerdict,
  buildDockerRunArgs,
  computeNextStreak,
  normalizeOutput,
  outputsMatch,
  truncateOutput,
} from './verdict-evaluator';

test('normalizeOutput strips CRLF and trailing whitespace', () => {
  assert.equal(normalizeOutput('0 1  \r\n2 3 \r\n'), '0 1\n2 3');
});

test('outputsMatch compares normalized stdout cleanly', () => {
  assert.equal(outputsMatch('YES\r\n', 'YES'), true);
  assert.equal(outputsMatch('NO\n', 'YES'), false);
});

test('aggregateVerdict enforces correct priority order', () => {
  assert.equal(aggregateVerdict(['ACCEPTED', 'ACCEPTED']), 'ACCEPTED');
  assert.equal(aggregateVerdict(['ACCEPTED', 'WRONG_ANSWER']), 'WRONG_ANSWER');
  assert.equal(aggregateVerdict(['WRONG_ANSWER', 'TIME_LIMIT_EXCEEDED']), 'TIME_LIMIT_EXCEEDED');
  assert.equal(aggregateVerdict(['RUNTIME_ERROR', 'COMPILATION_ERROR']), 'COMPILATION_ERROR');
  assert.equal(aggregateVerdict(['ACCEPTED', 'INTERNAL_ERROR']), 'INTERNAL_ERROR');
  assert.equal(aggregateVerdict([]), 'INTERNAL_ERROR');
});

test('buildDockerRunArgs includes critical sandbox security flags', () => {
  const args = buildDockerRunArgs({
    language: 'PYTHON',
    workDir: '/tmp/job-1',
    memoryLimitMb: 256,
    command: 'python3 solution.py',
  });
  assert.ok(args.includes('--network') && args.includes('none'));
  assert.ok(args.includes('--read-only'));
  assert.ok(args.includes('--cap-drop') && args.includes('ALL'));
  assert.ok(args.includes('--security-opt') && args.includes('no-new-privileges'));
  assert.ok(args.includes('--pids-limit'));
});

test('truncateOutput caps oversized stdout', () => {
  const out = truncateOutput('a'.repeat(500), 100);
  assert.ok(out.includes('[output truncated]'));
});

test('computeNextStreak increments on consecutive UTC days and resets after gaps', () => {
  const day1 = new Date('2026-12-10T10:00:00Z');
  const day2 = new Date('2026-12-11T08:00:00Z');
  const day4 = new Date('2026-12-13T08:00:00Z');
  assert.equal(computeNextStreak(null, 0, day1), 1);
  assert.equal(computeNextStreak(day1, 3, day1), 3);
  assert.equal(computeNextStreak(day1, 3, day2), 4);
  assert.equal(computeNextStreak(day1, 5, day4), 1);
});
