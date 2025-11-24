import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { CreateTaskCommand } from '../commands/create-task.command';
import { TaskDomain } from '../domain/task.domain';
import { ITaskRepository } from '../repositories/task.repository.interface';
import { TaskCreatedEvent } from '../events/task-created.event';
import { Injectable, Inject } from '@nestjs/common';

@Injectable()
@CommandHandler(CreateTaskCommand)
export class CreateTaskHandler implements ICommandHandler<CreateTaskCommand> {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateTaskCommand): Promise<TaskDomain> {
    const task = TaskDomain.create(
      command.title,
      command.description,
      command.userId,
      command.tenantId,
    );

    const savedTask = await this.taskRepository.save(task);

    // Emit event
    this.eventBus.publish(
      new TaskCreatedEvent(
        savedTask.id,
        savedTask.userId,
        savedTask.tenantId,
        savedTask.title,
      ),
    );

    return savedTask;
  }
}
