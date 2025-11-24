import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskDeletedEvent } from '../events/task-deleted.event';
import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { TasksGateway } from '../../gateway/tasks.gateway';

@Injectable()
@EventsHandler(TaskDeletedEvent)
export class TaskDeletedHandler implements IEventHandler<TaskDeletedEvent> {
  constructor(
    @Inject(forwardRef(() => TasksGateway))
    private readonly tasksGateway: TasksGateway,
  ) {}

  handle(event: TaskDeletedEvent) {
    // Broadcast to WebSocket clients
    this.tasksGateway.broadcastTaskDeleted(event.userId, event.taskId);
  }
}
