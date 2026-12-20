import { Global, Logger, Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { SOCKET_EVENTS, type SubmissionStatusEvent } from '@codearena/shared';
import { loadEnv } from '../config/env';
import type { AuthenticatedUser } from '../common/decorators/auth.decorators';

function parseCookieValue(cookieHeader: string | undefined, key: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [k, ...rest] = part.trim().split('=');
    if (k === key) return decodeURIComponent(rest.join('='));
  }
  return null;
}

@WebSocketGateway({
  cors: {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      const allowed = (process.env.WEB_ORIGIN ?? 'http://localhost:3000')
        .split(',')
        .map((o) => o.trim().replace(/\/$/, ''));
      if (allowed.includes(origin.replace(/\/$/, ''))) {
        callback(null, true);
      } else {
        callback(new Error('Origin not allowed for Socket.IO'));
      }
    },
    credentials: true,
  },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket): Promise<void> {
    const cookieHeader = client.handshake.headers.cookie;
    const token =
      parseCookieValue(cookieHeader, 'ca_access') ??
      (client.handshake.auth?.token as string | undefined) ??
      null;

    if (token) {
      try {
        const env = loadEnv();
        const user = await this.jwtService.verifyAsync<AuthenticatedUser>(token, {
          secret: env.JWT_ACCESS_SECRET,
        });
        client.data.user = user;
        await client.join(`user:${user.sub}`);
      } catch {
        // Allow public listeners (leaderboard / contests) without personal room
        client.data.user = undefined;
      }
    }
    this.logger.log(`Socket connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Socket disconnected: ${client.id}`);
  }

  @SubscribeMessage('contest:join')
  async handleJoinContest(client: Socket, contestId: string): Promise<{ joined: string }> {
    if (typeof contestId === 'string' && contestId.length > 0 && contestId.length < 64) {
      await client.join(`contest:${contestId}`);
    }
    return { joined: contestId };
  }

  emitSubmissionUpdated(event: SubmissionStatusEvent): void {
    this.server?.to(`user:${event.userId}`).emit(SOCKET_EVENTS.SUBMISSION_UPDATED, event);
    if (event.contestId && event.verdict === 'ACCEPTED') {
      this.server?.to(`contest:${event.contestId}`).emit(SOCKET_EVENTS.CONTEST_STANDINGS, {
        contestId: event.contestId,
        updatedAt: event.updatedAt,
      });
    }
  }

  emitLeaderboardUpdated(period: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' = 'GLOBAL'): void {
    this.server?.emit(SOCKET_EVENTS.LEADERBOARD_UPDATED, {
      period,
      updatedAt: new Date().toISOString(),
    });
  }

  emitNotification(userId: string, title: string, message: string): void {
    this.server?.to(`user:${userId}`).emit(SOCKET_EVENTS.NOTIFICATION, {
      title,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}

@Global()
@Module({
  providers: [RealtimeGateway],
  exports: [RealtimeGateway],
})
export class RealtimeModule {}
