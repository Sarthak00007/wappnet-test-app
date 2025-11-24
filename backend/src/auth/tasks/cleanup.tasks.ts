import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TokenService } from '../services/token.service';
import { SessionService } from '../services/session.service';

@Injectable()
export class CleanupTasks {
  constructor(
    private tokenService: TokenService,
    private sessionService: SessionService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async cleanupExpiredTokens() {
    const deleted = await this.tokenService.cleanupExpiredTokens();
    console.log(`Cleaned up ${deleted} expired refresh tokens`);
  }

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async cleanupExpiredSessions() {
    const deleted = await this.sessionService.cleanupExpiredSessions();
    console.log(`Cleaned up ${deleted} expired sessions`);
  }

  @Cron(CronExpression.EVERY_WEEK)
  async cleanupInactiveSessions() {
    const deleted = await this.sessionService.cleanupInactiveSessions(30);
    console.log(`Cleaned up ${deleted} inactive sessions`);
  }
}

