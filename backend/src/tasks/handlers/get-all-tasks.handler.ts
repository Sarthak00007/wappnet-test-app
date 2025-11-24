import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetAllTasksQuery } from '../queries/get-all-tasks.query';
import { TaskDomain } from '../domain/task.domain';
import { ITaskRepository } from '../repositories/task.repository.interface';
import { Injectable, Inject } from '@nestjs/common';

@Injectable()
@QueryHandler(GetAllTasksQuery)
export class GetAllTasksHandler implements IQueryHandler<GetAllTasksQuery> {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  async execute(query: GetAllTasksQuery): Promise<TaskDomain[]> {
    return this.taskRepository.findAll(query.userId, query.tenantId);
  }
}
