import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { UpdateTaskCommand } from '../commands/update-task.command';
import { TaskDomain } from '../domain/task.domain';
import { ITaskRepository } from '../repositories/task.repository.interface';
import { TaskUpdatedEvent } from '../events/task-updated.event';
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  Inject,
} from '@nestjs/common';

@Injectable()
@CommandHandler(UpdateTaskCommand)
export class UpdateTaskHandler implements ICommandHandler<UpdateTaskCommand> {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: UpdateTaskCommand): Promise<TaskDomain> {
    const task = await this.taskRepository.findById(
      command.id,
      command.tenantId,
    );

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (!task.belongsToUser(command.userId)) {
      throw new ForbiddenException('You do not have access to this task');
    }

    if (!task.belongsToTenant(command.tenantId)) {
      throw new ForbiddenException('Task does not belong to your tenant');
    }

    // Optimistic locking check
    if (command.version !== undefined && task.version !== command.version) {
      throw new ConflictException(
        'Task has been modified by another user. Please refresh and try again.',
      );
    }

    let updatedTask = task;

    if (command.status) {
      updatedTask = updatedTask.updateStatus(command.status);
    }

    if (command.title || command.description !== undefined) {
      updatedTask = updatedTask.updateTitleAndDescription(
        command.title || updatedTask.title,
        command.description !== undefined
          ? command.description
          : updatedTask.description,
      );
    }

    if (command.completed !== undefined) {
      updatedTask = command.completed
        ? updatedTask.markAsCompleted()
        : updatedTask.updateStatus('todo');
    }

    const savedTask = await this.taskRepository.save(updatedTask);

    // Emit event
    this.eventBus.publish(
      new TaskUpdatedEvent(savedTask.id, savedTask.userId, savedTask.tenantId, {
        title: command.title,
        description: command.description,
        status: command.status,
        completed: command.completed,
      }),
    );

    return savedTask;
  }
}
