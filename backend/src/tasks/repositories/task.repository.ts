import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity';
import { TaskDomain } from '../domain/task.domain';
import { ITaskRepository, NewTaskDomain } from './task.repository.interface';

@Injectable()
export class TaskRepository implements ITaskRepository {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async findById(
    id: string,
    tenantId?: string | null,
    includeDeleted: boolean = false,
  ): Promise<TaskDomain | null> {
    const where: any = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }

    const task = await this.taskRepository.findOne({
      where,
      withDeleted: includeDeleted, // Include soft-deleted tasks if requested
    });
    return task ? this.toDomain(task) : null;
  }

  async findAll(
    userId: string,
    tenantId?: string | null,
  ): Promise<TaskDomain[]> {
    const where: any = { userId };
    if (tenantId) {
      where.tenantId = tenantId;
    }

    const tasks = await this.taskRepository.find({
      where,
      order: { createdAt: 'DESC' },
      withDeleted: false, // Exclude soft-deleted tasks
    });
    return tasks.map((task) => this.toDomain(task));
  }

  async save(task: TaskDomain | NewTaskDomain): Promise<TaskDomain> {
    const entity = this.toEntity(task);
    const saved = await this.taskRepository.save(entity);
    return this.toDomain(saved);
  }

  async delete(id: string, tenantId?: string | null): Promise<void> {
    const where: any = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    // Soft delete
    await this.taskRepository.softDelete(where);
  }

  async restore(id: string, tenantId?: string | null): Promise<void> {
    const where: any = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    await this.taskRepository.restore(where);
  }

  async hardDelete(id: string, tenantId?: string | null): Promise<void> {
    const where: any = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    await this.taskRepository.delete(where);
  }

  async findByIds(
    ids: string[],
    tenantId?: string | null,
  ): Promise<TaskDomain[]> {
    const queryBuilder = this.taskRepository
      .createQueryBuilder('task')
      .where('task.id IN (:...ids)', { ids })
      .andWhere('task.deletedAt IS NULL');

    if (tenantId) {
      queryBuilder.andWhere('task.tenantId = :tenantId', { tenantId });
    }

    const tasks = await queryBuilder.getMany();
    return tasks.map((task) => this.toDomain(task));
  }

  private toDomain(task: Task): TaskDomain {
    return new TaskDomain(
      task.id,
      task.title,
      task.description,
      task.completed,
      (task.status || 'todo') as 'todo' | 'in-progress' | 'done',
      task.userId,
      task.tenantId || null,
      task.createdAt,
      task.updatedAt,
      task.version || 0,
    );
  }

  private toEntity(task: TaskDomain | NewTaskDomain): Task {
    const entity = new Task();
    if (task.id) entity.id = task.id;
    entity.title = task.title;
    entity.description = task.description;
    entity.completed = task.completed;
    entity.status = task.status;
    entity.userId = task.userId;
    entity.tenantId = task.tenantId || undefined;
    entity.version = task.version || 0;
    return entity;
  }
}
