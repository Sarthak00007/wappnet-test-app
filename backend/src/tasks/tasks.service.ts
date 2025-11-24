import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateTaskCommand } from './commands/create-task.command';
import { UpdateTaskCommand } from './commands/update-task.command';
import { DeleteTaskCommand } from './commands/delete-task.command';
import { PermanentDeleteTaskCommand } from './commands/permanent-delete-task.command';
import { GetTaskQuery } from './queries/get-task.query';
import { GetAllTasksQuery } from './queries/get-all-tasks.query';
import { TaskDomain } from './domain/task.domain';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  async create(
    createTaskDto: CreateTaskDto,
    userId: string,
    tenantId: string | null = null,
  ): Promise<TaskDomain> {
    return this.commandBus.execute(
      new CreateTaskCommand(
        createTaskDto.title,
        createTaskDto.description || null,
        userId,
        tenantId,
      ),
    );
  }

  async findAll(
    userId: string,
    tenantId: string | null = null,
  ): Promise<TaskDomain[]> {
    return this.queryBus.execute(new GetAllTasksQuery(userId, tenantId));
  }

  async findOne(
    id: string,
    userId: string,
    tenantId: string | null = null,
  ): Promise<TaskDomain> {
    return this.queryBus.execute(new GetTaskQuery(id, userId, tenantId));
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    userId: string,
    tenantId: string | null = null,
  ): Promise<TaskDomain> {
    return this.commandBus.execute(
      new UpdateTaskCommand(
        id,
        userId,
        tenantId,
        updateTaskDto.title,
        updateTaskDto.description,
        updateTaskDto.status as 'todo' | 'in-progress' | 'done' | undefined,
        updateTaskDto.completed,
        updateTaskDto.version,
      ),
    );
  }

  async remove(
    id: string,
    userId: string,
    tenantId: string | null = null,
  ): Promise<void> {
    return this.commandBus.execute(new DeleteTaskCommand(id, userId, tenantId));
  }

  async permanentDelete(
    id: string,
    userId: string,
    tenantId: string | null = null,
  ): Promise<void> {
    return this.commandBus.execute(new PermanentDeleteTaskCommand(id, userId, tenantId));
  }

  async bulkUpdate(
    taskIds: string[],
    updateTaskDto: UpdateTaskDto,
    userId: string,
    tenantId: string | null = null,
  ): Promise<TaskDomain[]> {
    const results: TaskDomain[] = [];
    for (const taskId of taskIds) {
      try {
        const updated = await this.update(
          taskId,
          updateTaskDto,
          userId,
          tenantId,
        );
        results.push(updated);
      } catch (error) {
        // Continue with other tasks even if one fails
        console.error(`Failed to update task ${taskId}:`, error);
      }
    }
    return results;
  }

  async bulkDelete(
    taskIds: string[],
    userId: string,
    tenantId: string | null = null,
  ): Promise<void> {
    for (const taskId of taskIds) {
      try {
        await this.remove(taskId, userId, tenantId);
      } catch (error) {
        // Continue with other tasks even if one fails
        console.error(`Failed to delete task ${taskId}:`, error);
      }
    }
  }
}
