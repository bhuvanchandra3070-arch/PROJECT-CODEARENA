import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const ms = Date.now() - start;
          this.logger.log(
            JSON.stringify({
              method: req.method,
              path: req.originalUrl,
              status: res.statusCode,
              durationMs: ms,
            }),
          );
        },
        error: () => {
          const ms = Date.now() - start;
          this.logger.warn(
            JSON.stringify({
              method: req.method,
              path: req.originalUrl,
              status: res.statusCode,
              durationMs: ms,
            }),
          );
        },
      }),
    );
  }
}
