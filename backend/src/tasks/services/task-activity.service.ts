import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskActivity, ActivityType } from '../entities/task-activity.entity';

@Injectable()
export class TaskActivityService {
  constructor(
    @InjectRepository(TaskActivity)
    private readonly activityRepository: Repository<TaskActivity>,
  ) {}

  async createActivity(
    taskId: string,
    userId: string,
    type: ActivityType,
    metadata?: Record<string, any>,
  ): Promise<TaskActivity> {
    const activity = this.activityRepository.create({
      taskId,
      userId,
      type,
      metadata: metadata || null,
    });

    return this.activityRepository.save(activity);
  }

  async getTaskActivities(
    taskId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ activities: TaskActivity[]; total: number; hasMore: boolean }> {
    const skip = (page - 1) * limit;

    const [activities, total] = await this.activityRepository.findAndCount({
      where: { taskId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      activities,
      total,
      hasMore: skip + activities.length < total,
    };
  }
}

