import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { UserRole } from '@codearena/shared';
import { loadEnv } from '../config/env';
import { AuthenticatedUser, ROLES_KEY } from '../common/decorators/auth.decorators';

export const ACCESS_COOKIE_NAME = 'ca_access';
export const REFRESH_COOKIE_NAME = 'ca_refresh';

function extractAccessToken(req: Request): string | null {
  const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const token = extractAccessToken(req);
    if (!token) {
      throw new UnauthorizedException('Authentication required.');
    }

    try {
      const env = loadEnv();
      const payload = await this.jwtService.verifyAsync<AuthenticatedUser>(token, {
        secret: env.JWT_ACCESS_SECRET,
      });
      req.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token.');
    }
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const token = extractAccessToken(req);
    if (!token) return true;

    try {
      const env = loadEnv();
      req.user = await this.jwtService.verifyAsync<AuthenticatedUser>(token, {
        secret: env.JWT_ACCESS_SECRET,
      });
    } catch {
      req.user = undefined;
    }
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    if (!req.user) {
      throw new UnauthorizedException('Authentication required.');
    }
    if (!requiredRoles.includes(req.user.role)) {
      throw new ForbiddenException('Insufficient permissions for this action.');
    }
    return true;
  }
}
