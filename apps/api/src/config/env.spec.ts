import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeEqual } from '../common/security/csrf.middleware';
import { loadEnv, validateEnvObject } from './env';

test('loadEnv validates and returns typed development defaults', () => {
  const env = loadEnv();
  assert.equal(typeof env.API_PORT, 'number');
  assert.ok(env.API_PORT >= 1 && env.API_PORT <= 65535);
  assert.ok(env.JWT_ACCESS_SECRET.length >= 16);
  assert.ok(env.JWT_REFRESH_SECRET.length >= 16);
  assert.ok(env.allowedOrigins.length >= 1);
  assert.equal(env.JUDGE_QUEUE_NAME, 'code-submissions');
});

test('validateEnvObject rejects missing or placeholder secrets in production', () => {
  assert.throws(
    () =>
      validateEnvObject({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://u:p@db:5432/codearena',
      }),
    /Invalid environment configuration|Production security validation failed/,
  );

  assert.throws(
    () =>
      validateEnvObject({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://u:p@db:5432/codearena',
        WEB_ORIGIN: '*',
        JWT_ACCESS_SECRET: 'a'.repeat(40),
        JWT_REFRESH_SECRET: 'b'.repeat(40),
        INTERNAL_JUDGE_TOKEN: 'c'.repeat(40),
      }),
    /wildcard/,
  );

  assert.throws(
    () =>
      validateEnvObject({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://u:p@db:5432/codearena',
        WEB_ORIGIN: 'https://codearena.example.com',
        JWT_ACCESS_SECRET: 'x'.repeat(40),
        JWT_REFRESH_SECRET: 'x'.repeat(40),
        INTERNAL_JUDGE_TOKEN: 'y'.repeat(40),
      }),
    /distinct/,
  );
});

test('validateEnvObject accepts hardened production config', () => {
  const env = validateEnvObject({
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://u:p@db:5432/codearena',
    WEB_ORIGIN: 'https://codearena.example.com, https://admin.codearena.example.com/',
    JWT_ACCESS_SECRET: 'a'.repeat(48),
    JWT_REFRESH_SECRET: 'b'.repeat(48),
    INTERNAL_JUDGE_TOKEN: 'c'.repeat(48),
    COOKIE_SECURE: 'true',
  });
  assert.equal(env.swaggerEnabled, false);
  assert.deepEqual(env.allowedOrigins, [
    'https://codearena.example.com',
    'https://admin.codearena.example.com',
  ]);
});

test('safeEqual performs exact length-checked comparison', () => {
  assert.equal(safeEqual('token-abc', 'token-abc'), true);
  assert.equal(safeEqual('token-abc', 'token-abd'), false);
  assert.equal(safeEqual('short', 'longer-value'), false);
});
