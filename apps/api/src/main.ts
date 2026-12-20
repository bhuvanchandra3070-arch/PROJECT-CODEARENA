import 'reflect-metadata';
import 'dotenv/config';
import { ForbiddenException, Logger, ValidationPipe, type LogLevel } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { createCsrfMiddleware } from './common/security/csrf.middleware';
import { loadEnv } from './config/env';

async function bootstrap() {
  const env = loadEnv();
  const logger = new Logger('Bootstrap');

  const logLevels: LogLevel[] =
    env.LOG_LEVEL === 'error'
      ? ['error']
      : env.LOG_LEVEL === 'warn'
        ? ['error', 'warn']
        : env.LOG_LEVEL === 'debug'
          ? ['error', 'warn', 'log', 'debug']
          : env.LOG_LEVEL === 'verbose'
            ? ['error', 'warn', 'log', 'debug', 'verbose']
            : ['error', 'warn', 'log'];

  const app = await NestFactory.create(AppModule, { logger: logLevels });
  app.enableShutdownHooks();
  app.setGlobalPrefix('api');

  if (env.TRUST_PROXY) {
    const expressApp = app.getHttpAdapter().getInstance() as { set: (k: string, v: number) => void };
    expressApp.set('trust proxy', 1);
  }

  app.use(helmet());
  app.use(cookieParser());
  app.use(json({ limit: '512kb' }));
  app.use(urlencoded({ extended: true, limit: '512kb' }));

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Allow same-origin / server-to-server requests with no Origin header
      if (!origin) {
        callback(null, true);
        return;
      }
      const normalized = origin.replace(/\/$/, '');
      if (env.allowedOrigins.includes(normalized)) {
        callback(null, true);
      } else {
        callback(new ForbiddenException(`Origin ${origin} is not allowed by CORS policy.`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Judge-Token'],
  });

  app.use(
    createCsrfMiddleware(
      env.allowedOrigins,
      env.NODE_ENV === 'production' || env.COOKIE_SECURE,
      env.COOKIE_DOMAIN,
    ),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  if (env.swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('CodeArena API')
      .setDescription(
        'REST & WebSocket API for CodeArena — competitive programming platform with isolated BullMQ code execution.',
      )
      .setVersion('1.0.0')
      .addBearerAuth()
      .addCookieAuth('ca_access')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
    logger.log(`Swagger docs enabled at http://localhost:${env.API_PORT}/api/docs`);
  }

  await app.listen(env.API_PORT);
  logger.log(
    `CodeArena API running at http://localhost:${env.API_PORT}/api (env=${env.NODE_ENV}, origins=${env.allowedOrigins.join(',')})`,
  );
}

void bootstrap();
