import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Notification,
  NotificationType,
  NotificationStatus,
} from '../entities/notification.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async create(
    userId: string,
    type: NotificationType,
    payload: Record<string, any>,
    socketId?: string,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId,
      type,
      payload,
      socketId: socketId || null,
      status: NotificationStatus.PENDING,
    });

    return this.notificationRepository.save(notification);
  }

  async markAsDelivered(notificationId: string): Promise<void> {
    await this.notificationRepository.update(notificationId, {
      status: NotificationStatus.DELIVERED,
      deliveredAt: new Date(),
    });
  }

  async acknowledge(notificationId: string): Promise<void> {
    await this.notificationRepository.update(notificationId, {
      status: NotificationStatus.ACKNOWLEDGED,
      acknowledgedAt: new Date(),
    });
  }

  async markAsFailed(notificationId: string): Promise<void> {
    await this.notificationRepository.update(notificationId, {
      status: NotificationStatus.FAILED,
    });
  }

  async getPendingNotifications(
    userId: string,
    socketId?: string,
  ): Promise<Notification[]> {
    const query = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId })
      .andWhere('notification.status = :status', {
        status: NotificationStatus.PENDING,
      })
      .orderBy('notification.createdAt', 'ASC');

    if (socketId) {
      query.andWhere(
        '(notification.socketId IS NULL OR notification.socketId = :socketId)',
        { socketId },
      );
    }

    return query.getMany();
  }

  async getUnacknowledgedNotifications(
    userId: string,
  ): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: {
        userId,
        status: NotificationStatus.DELIVERED,
      },
      order: {
        createdAt: 'ASC',
      },
    });
  }
}

