import { EventsHandler, IEventHandler, QueryBus } from '@nestjs/cqrs';
import { TaskUpdatedEvent } from '../events/task-updated.event';
import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { TasksGateway } from '../../gateway/tasks.gateway';
import { GetTaskQuery } from '../queries/get-task.query';

@Injectable()
@EventsHandler(TaskUpdatedEvent)
export class TaskUpdatedHandler implements IEventHandler<TaskUpdatedEvent> {
  constructor(
    @Inject(forwardRef(() => TasksGateway))
    private readonly tasksGateway: TasksGateway,
    private readonly queryBus: QueryBus,
  ) {}

  async handle(event: TaskUpdatedEvent) {
    try {
      // Fetch the full updated task to ensure we have all fields
      const updatedTask = await this.queryBus.execute(
        new GetTaskQuery(event.taskId, event.userId, event.tenantId),
      );

      if (updatedTask) {
        // Convert TaskDomain to plain object for socket emission
        // Ensure dates are serialized as ISO strings for frontend compatibility
        const taskPayload = {
          id: updatedTask.id,
          title: updatedTask.title,
          description: updatedTask.description || undefined,
          status: updatedTask.status,
          completed: updatedTask.completed,
          userId: updatedTask.userId,
          tenantId: updatedTask.tenantId,
          version: updatedTask.version || 0,
          createdAt: updatedTask.createdAt instanceof Date 
            ? updatedTask.createdAt.toISOString() 
            : updatedTask.createdAt,
          updatedAt: updatedTask.updatedAt instanceof Date 
            ? updatedTask.updatedAt.toISOString() 
            : updatedTask.updatedAt,
        };

        // Broadcast to WebSocket clients with full task data
        this.tasksGateway.broadcastTaskUpdated(event.userId, taskPayload);
      }
    } catch (error) {
      console.error('Error handling TaskUpdatedEvent:', error);
      // Fallback to broadcasting with partial data if fetching fails
      this.tasksGateway.broadcastTaskUpdated(event.userId, {
        id: event.taskId,
        ...event.changes,
        userId: event.userId,
        tenantId: event.tenantId,
      });
    }
  }
}
