import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Presence } from '../entities/presence.entity';

@Injectable()
export class PresenceService {
  constructor(
    @InjectRepository(Presence)
    private readonly presenceRepository: Repository<Presence>,
  ) {}

  async updatePresence(
    userId: string,
    socketId: string,
    taskId: string | null = null,
  ): Promise<Presence> {
    // Remove old presence for this socket
    await this.presenceRepository.delete({ socketId });

    // Create or update presence
    const presence = this.presenceRepository.create({
      userId,
      socketId,
      taskId,
      lastSeen: new Date(),
    });

    return this.presenceRepository.save(presence);
  }

  async removePresence(socketId: string): Promise<void> {
    await this.presenceRepository.delete({ socketId });
  }

  async getOnlineUsers(taskId?: string): Promise<string[]> {
    const query = this.presenceRepository
      .createQueryBuilder('presence')
      .select('DISTINCT presence.userId', 'userId')
      .where('presence.lastSeen > :threshold', {
        threshold: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes
      });

    if (taskId) {
      query.andWhere('presence.taskId = :taskId', { taskId });
    }

    const results = await query.getRawMany();
    return results.map((r) => r.userId);
  }

  async getViewingUsers(taskId: string): Promise<string[]> {
    return this.getOnlineUsers(taskId);
  }

  async cleanupStalePresence(): Promise<void> {
    const threshold = new Date(Date.now() - 10 * 60 * 1000); // 10 minutes
    await this.presenceRepository.delete({
      lastSeen: LessThan(threshold),
    });
  }
}

