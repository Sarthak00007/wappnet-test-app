import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetTaskQuery } from '../queries/get-task.query';
import { TaskDomain } from '../domain/task.domain';
import { ITaskRepository } from '../repositories/task.repository.interface';
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';

@Injectable()
@QueryHandler(GetTaskQuery)
export class GetTaskHandler implements IQueryHandler<GetTaskQuery> {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  async execute(query: GetTaskQuery): Promise<TaskDomain> {
    const task = await this.taskRepository.findById(query.id, query.tenantId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (!task.belongsToUser(query.userId)) {
      throw new ForbiddenException('You do not have access to this task');
    }

    if (!task.belongsToTenant(query.tenantId)) {
      throw new ForbiddenException('Task does not belong to your tenant');
    }

    return task;
  }
}
