import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { PermanentDeleteTaskCommand } from '../commands/permanent-delete-task.command';
import { ITaskRepository } from '../repositories/task.repository.interface';
import { TaskDeletedEvent } from '../events/task-deleted.event';
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';

@Injectable()
@CommandHandler(PermanentDeleteTaskCommand)
export class PermanentDeleteTaskHandler implements ICommandHandler<PermanentDeleteTaskCommand> {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: PermanentDeleteTaskCommand): Promise<void> {
    // Find task including soft-deleted ones
    const task = await this.taskRepository.findById(
      command.id,
      command.tenantId,
      true, // includeDeleted = true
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

    // Hard delete (permanent)
    await this.taskRepository.hardDelete(command.id, command.tenantId);

    // Emit event
    this.eventBus.publish(
      new TaskDeletedEvent(task.id, task.userId, task.tenantId),
    );
  }
}

