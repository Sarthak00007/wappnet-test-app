import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { DeleteTaskCommand } from '../commands/delete-task.command';
import { ITaskRepository } from '../repositories/task.repository.interface';
import { TaskDeletedEvent } from '../events/task-deleted.event';
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';

@Injectable()
@CommandHandler(DeleteTaskCommand)
export class DeleteTaskHandler implements ICommandHandler<DeleteTaskCommand> {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: DeleteTaskCommand): Promise<void> {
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

    await this.taskRepository.delete(command.id, command.tenantId);

    // Emit event
    this.eventBus.publish(
      new TaskDeletedEvent(task.id, task.userId, task.tenantId),
    );
  }
}
