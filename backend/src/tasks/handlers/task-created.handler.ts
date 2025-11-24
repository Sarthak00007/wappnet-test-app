import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskCreatedEvent } from '../events/task-created.event';
import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { TasksGateway } from '../../gateway/tasks.gateway';

@Injectable()
@EventsHandler(TaskCreatedEvent)
export class TaskCreatedHandler implements IEventHandler<TaskCreatedEvent> {
  constructor(
    @Inject(forwardRef(() => TasksGateway))
    private readonly tasksGateway: TasksGateway,
  ) {}

  handle(event: TaskCreatedEvent) {
    // Broadcast to WebSocket clients
    this.tasksGateway.broadcastTaskCreated(event.userId, {
      id: event.taskId,
      title: event.title,
      userId: event.userId,
      tenantId: event.tenantId,
    });
  }
}
