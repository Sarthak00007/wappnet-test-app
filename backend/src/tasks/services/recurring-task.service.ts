import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RecurringTask } from '../entities/recurring-task.entity';
import { Task } from '../entities/task.entity';
import { TasksService } from '../tasks.service';
import { EventBus } from '@nestjs/cqrs';
import { TaskCreatedEvent } from '../events/task-created.event';

@Injectable()
export class RecurringTaskService {
  constructor(
    @InjectRepository(RecurringTask)
    private readonly recurringTaskRepository: Repository<RecurringTask>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @Inject(forwardRef(() => TasksService))
    private readonly tasksService: TasksService,
    private readonly eventBus: EventBus,
  ) {}

  async createRecurringTask(
    taskId: string,
    cronExpression: string,
    maxOccurrences?: number,
    tenantId?: string | null,
  ): Promise<RecurringTask> {
    const task = await this.taskRepository.findOne({
      where: { id: taskId, tenantId: tenantId || undefined },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const nextRunAt = this.calculateNextRun(cronExpression);

    const recurringTask = new RecurringTask();
    recurringTask.taskId = taskId;
    recurringTask.cronExpression = cronExpression;
    recurringTask.nextRunAt = nextRunAt;
    recurringTask.isActive = true;
    recurringTask.maxOccurrences = maxOccurrences || null;
    recurringTask.currentOccurrences = 0;

    return this.recurringTaskRepository.save(recurringTask);
  }

  async updateRecurringTask(
    id: string,
    cronExpression?: string,
    isActive?: boolean,
    maxOccurrences?: number,
  ): Promise<RecurringTask> {
    const recurringTask = await this.recurringTaskRepository.findOne({
      where: { id },
    });

    if (!recurringTask) {
      throw new NotFoundException('Recurring task not found');
    }

    if (cronExpression) {
      recurringTask.cronExpression = cronExpression;
      recurringTask.nextRunAt = this.calculateNextRun(cronExpression);
    }
    if (isActive !== undefined) {
      recurringTask.isActive = isActive;
    }
    if (maxOccurrences !== undefined) {
      recurringTask.maxOccurrences = maxOccurrences;
    }

    return this.recurringTaskRepository.save(recurringTask);
  }

  async deleteRecurringTask(id: string): Promise<void> {
    await this.recurringTaskRepository.delete(id);
  }

  @Cron(CronExpression.EVERY_MINUTE) // Check every minute
  async processRecurringTasks() {
    const now = new Date();
    const recurringTasks = await this.recurringTaskRepository.find({
      where: { isActive: true },
      relations: ['task'],
    });

    for (const recurringTask of recurringTasks) {
      if (
        recurringTask.nextRunAt &&
        recurringTask.nextRunAt <= now &&
        (!recurringTask.maxOccurrences ||
          recurringTask.currentOccurrences < recurringTask.maxOccurrences)
      ) {
        await this.createTaskInstance(recurringTask);
      }
    }
  }

  private async createTaskInstance(recurringTask: RecurringTask) {
    const originalTask = recurringTask.task;

    // Create a new task instance
    const newTask = await this.tasksService.create(
      {
        title: originalTask.title,
        description: originalTask.description,
      },
      originalTask.userId,
      originalTask.tenantId || null,
    );

    // Update recurring task
    recurringTask.lastRunAt = new Date();
    recurringTask.currentOccurrences += 1;
    recurringTask.nextRunAt = this.calculateNextRun(
      recurringTask.cronExpression,
    );

    await this.recurringTaskRepository.save(recurringTask);

    // Emit event
    this.eventBus.publish(
      new TaskCreatedEvent(
        newTask.id,
        newTask.title,
        newTask.userId,
        newTask.tenantId,
      ),
    );
  }

  private calculateNextRun(cronExpression: string): Date {
    // Calculate next run time based on cron expression
    // This is a simplified version - for production, consider using a library
    // that properly parses cron expressions and calculates next execution time
    const now = new Date();
    const nextRun = new Date(now);
    
    // Basic parsing for common patterns
    // Format: "minute hour day month dayOfWeek"
    const parts = cronExpression.split(' ');
    if (parts.length === 5) {
      const [minute, hour, day, month, dayOfWeek] = parts;
      
      // If all are *, schedule for next day at 9 AM
      if (minute === '*' && hour === '*' && day === '*' && month === '*' && dayOfWeek === '*') {
        nextRun.setDate(nextRun.getDate() + 1);
        nextRun.setHours(9, 0, 0, 0);
      } else {
        // For more complex expressions, schedule for next day
        // In production, use a proper cron parser library
        nextRun.setDate(nextRun.getDate() + 1);
        if (hour !== '*') {
          nextRun.setHours(parseInt(hour, 10), minute !== '*' ? parseInt(minute, 10) : 0, 0, 0);
        } else {
          nextRun.setHours(9, 0, 0, 0);
        }
      }
    } else {
      // Default: schedule for next day at 9 AM
      nextRun.setDate(nextRun.getDate() + 1);
      nextRun.setHours(9, 0, 0, 0);
    }
    
    return nextRun;
  }
}

