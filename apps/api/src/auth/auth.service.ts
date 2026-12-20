import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { loadEnv } from '../config/env';
import { PrismaService } from '../prisma/prisma.module';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from './auth.guards';
import type { ForgotPasswordDto, LoginDto, RegisterDto, ResetPasswordDto, VerifyEmailDto } from './dto/auth.dto';

function sha256(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

function generateOpaqueToken(): string {
  return randomBytes(32).toString('hex');
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
    const env = loadEnv();
    const isProd = env.NODE_ENV === 'production' || env.COOKIE_SECURE;
    const baseOpts = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: isProd,
      path: '/',
      ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
    };

    res.cookie(ACCESS_COOKIE_NAME, accessToken, {
      ...baseOpts,
      maxAge: 15 * 60 * 1000,
    });

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      ...baseOpts,
      maxAge: env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
    });
  }

  clearAuthCookies(res: Response): void {
    const env = loadEnv();
    const baseOpts = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: env.NODE_ENV === 'production' || env.COOKIE_SECURE,
      path: '/',
      ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
    };
    res.clearCookie(ACCESS_COOKIE_NAME, baseOpts);
    res.clearCookie(REFRESH_COOKIE_NAME, baseOpts);
  }

  private async issueSession(
    user: { id: string; email: string; username: string; role: 'USER' | 'ADMIN' },
    req: Request,
    res: Response,
  ): Promise<{ accessToken: string }> {
    const env = loadEnv();
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, username: user.username, role: user.role },
      { secret: env.JWT_ACCESS_SECRET, expiresIn: env.JWT_ACCESS_TTL as `${number}m` },
    );

    const refreshRaw = generateOpaqueToken();
    const expiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(refreshRaw),
        expiresAt,
        userAgent: req.headers['user-agent']?.slice(0, 255),
        ipAddress: req.ip,
      },
    });

    this.setAuthCookies(res, accessToken, refreshRaw);
    return { accessToken };
  }

  private formatPublicUser(user: {
    id: string;
    email: string;
    username: string;
    role: 'USER' | 'ADMIN';
    isEmailVerified: boolean;
    createdAt: Date;
    profile: {
      displayName: string;
      bio: string;
      avatarUrl: string | null;
      location: string;
      countryCode: string;
      rating: number;
      maxRating: number;
      xp: number;
      solvedCount: number;
      streakDays: number;
      longestStreak: number;
    } | null;
  }) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
      profile: user.profile,
    };
  }

  async register(dto: RegisterDto, req: Request, res: Response) {
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim().toLowerCase();

    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existing) {
      throw new ConflictException(
        existing.email === email ? 'Email is already registered.' : 'Username is already taken.',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        role: 'USER',
        profile: {
          create: {
            displayName: dto.displayName.trim(),
          },
        },
      },
      include: { profile: true },
    });

    // Generate email verification token
    const verifyRaw = generateOpaqueToken();
    await this.prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(verifyRaw),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const env = loadEnv();
    const devVerifyUrl =
      env.NODE_ENV !== 'production' ? `${env.WEB_ORIGIN}/verify-email?token=${verifyRaw}` : undefined;
    if (devVerifyUrl) {
      this.logger.log(`[DEV EMAIL] Verify ${email}: ${devVerifyUrl}`);
    }

    await this.issueSession(user, req, res);

    return {
      user: this.formatPublicUser(user),
      message: 'Account created successfully.',
      ...(devVerifyUrl ? { devVerificationUrl: devVerifyUrl } : {}),
    };
  }

  async login(dto: LoginDto, req: Request, res: Response) {
    const identifier = dto.identifier.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { username: identifier }] },
      include: { profile: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    await this.issueSession(user, req, res);

    return {
      user: this.formatPublicUser(user),
      message: 'Signed in successfully.',
    };
  }

  async logout(req: Request, res: Response) {
    const refreshRaw = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (refreshRaw) {
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash: sha256(refreshRaw), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    this.clearAuthCookies(res);
    return { message: 'Signed out successfully.' };
  }

  async refresh(req: Request, res: Response) {
    const refreshRaw = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!refreshRaw) {
      this.clearAuthCookies(res);
      throw new UnauthorizedException('Refresh token missing.');
    }

    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(refreshRaw) },
      include: { user: { include: { profile: true } } },
    });

    if (!tokenRecord || tokenRecord.revokedAt || tokenRecord.expiresAt < new Date()) {
      this.clearAuthCookies(res);
      throw new UnauthorizedException('Refresh token invalid or expired.');
    }

    // Rotate refresh token atomically
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    });

    await this.issueSession(tokenRecord.user, req, res);
    return { user: this.formatPublicUser(tokenRecord.user) };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) throw new UnauthorizedException('User not found.');
    return { user: this.formatPublicUser(user) };
  }

  async verifyEmail(dto: VerifyEmailDto) {
    const record = await this.prisma.emailVerificationToken.findUnique({
      where: { tokenHash: sha256(dto.token) },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('Verification token is invalid or expired.');
    }

    await this.prisma.$transaction([
      this.prisma.emailVerificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { isEmailVerified: true },
      }),
    ]);

    return { message: 'Email verified successfully.' };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Always return generic success to avoid email enumeration
    if (!user) {
      return { message: 'If that email exists, a password reset link has been generated.' };
    }

    const raw = generateOpaqueToken();
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(raw),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const env = loadEnv();
    const devResetUrl =
      env.NODE_ENV !== 'production' ? `${env.WEB_ORIGIN}/reset-password?token=${raw}` : undefined;
    if (devResetUrl) {
      this.logger.log(`[DEV EMAIL] Reset password for ${email}: ${devResetUrl}`);
    }

    return {
      message: 'If that email exists, a password reset link has been generated.',
      ...(devResetUrl ? { devResetUrl } : {}),
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: sha256(dto.token) },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('Reset token is invalid or expired.');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return { message: 'Password updated. Please sign in with your new password.' };
  }
}
