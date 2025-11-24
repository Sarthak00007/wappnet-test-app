import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PresenceService } from '../services/presence.service';

@Injectable()
export class PresenceCleanupTask {
  constructor(private readonly presenceService: PresenceService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleCleanup() {
    try {
      await this.presenceService.cleanupStalePresence();
      console.log('Presence cleanup completed');
    } catch (error) {
      console.error('Error during presence cleanup:', error);
    }
  }
}

