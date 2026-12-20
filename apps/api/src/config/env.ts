import { z } from 'zod';

const DEV_PLACEHOLDERS = [
  'dev-only-access-secret-change-in-production-32b',
  'dev-only-refresh-secret-change-in-production-32b',
  'dev-only-internal-judge-token-change-in-prod',
  'replace-with-at-least-32-char-random-access-secret',
  'replace-with-at-least-32-char-random-refresh-secret',
  'replace-with-32-char-random-internal-callback-token',
];

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_ORIGIN: z.string().min(1).default('http://localhost:3000'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters'),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
  COOKIE_DOMAIN: z.string().optional(),
  INTERNAL_JUDGE_TOKEN: z.string().min(16, 'INTERNAL_JUDGE_TOKEN must be at least 16 characters'),
  JUDGE_QUEUE_NAME: z.string().default('code-submissions'),
  ENABLE_SWAGGER: z
    .string()
    .optional()
    .transform((val) => (val === undefined ? undefined : val === 'true')),
  TRUST_PROXY: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
  LOG_LEVEL: z.enum(['error', 'warn', 'log', 'debug', 'verbose']).default('log'),
});

export type AppEnv = z.infer<typeof envSchema> & {
  allowedOrigins: string[];
  swaggerEnabled: boolean;
};

let cachedEnv: AppEnv | null = null;

export function resetEnvCache(): void {
  cachedEnv = null;
}

export function validateEnvObject(raw: Record<string, string | undefined>): AppEnv {
  const nodeEnv = (raw.NODE_ENV ?? 'development') as 'development' | 'test' | 'production';
  const isProd = nodeEnv === 'production';

  const merged = {
    ...raw,
    NODE_ENV: nodeEnv,
    DATABASE_URL:
      raw.DATABASE_URL ??
      (isProd
        ? ''
        : 'postgresql://codearena:codearena_dev_password_change_me@localhost:5432/codearena?schema=public'),
    JWT_ACCESS_SECRET:
      raw.JWT_ACCESS_SECRET ??
      (isProd ? '' : 'dev-only-access-secret-change-in-production-32b'),
    JWT_REFRESH_SECRET:
      raw.JWT_REFRESH_SECRET ??
      (isProd ? '' : 'dev-only-refresh-secret-change-in-production-32b'),
    INTERNAL_JUDGE_TOKEN:
      raw.INTERNAL_JUDGE_TOKEN ??
      (isProd ? '' : 'dev-only-internal-judge-token-change-in-prod'),
  };

  const parsed = envSchema.safeParse(merged);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data = parsed.data;
  const allowedOrigins = data.WEB_ORIGIN.split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (isProd) {
    const errors: string[] = [];
    if (data.JWT_ACCESS_SECRET.length < 32) {
      errors.push('JWT_ACCESS_SECRET must be at least 32 characters in production.');
    }
    if (data.JWT_REFRESH_SECRET.length < 32) {
      errors.push('JWT_REFRESH_SECRET must be at least 32 characters in production.');
    }
    if (data.INTERNAL_JUDGE_TOKEN.length < 32) {
      errors.push('INTERNAL_JUDGE_TOKEN must be at least 32 characters in production.');
    }
    if (data.JWT_ACCESS_SECRET === data.JWT_REFRESH_SECRET) {
      errors.push('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct values.');
    }
    for (const [key, val] of [
      ['JWT_ACCESS_SECRET', data.JWT_ACCESS_SECRET],
      ['JWT_REFRESH_SECRET', data.JWT_REFRESH_SECRET],
      ['INTERNAL_JUDGE_TOKEN', data.INTERNAL_JUDGE_TOKEN],
    ] as const) {
      if (DEV_PLACEHOLDERS.includes(val) || val.includes('replace-with')) {
        errors.push(`${key} must not use a development placeholder in production.`);
      }
    }
    if (allowedOrigins.includes('*')) {
      errors.push('WEB_ORIGIN must not contain wildcard "*" when credentialed cookies are enabled.');
    }
    if (errors.length > 0) {
      throw new Error(`Production security validation failed: ${errors.join(' ')}`);
    }
  }

  return {
    ...data,
    allowedOrigins,
    swaggerEnabled: data.ENABLE_SWAGGER ?? !isProd,
  };
}

export function loadEnv(): AppEnv {
  if (cachedEnv) return cachedEnv;
  cachedEnv = validateEnvObject(process.env);
  return cachedEnv;
}
