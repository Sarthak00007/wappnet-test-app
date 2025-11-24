import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { TaskDependency } from '../entities/task-dependency.entity';
import { Task } from '../entities/task.entity';

@Injectable()
export class TaskDependencyService {
  constructor(
    @InjectRepository(TaskDependency)
    private readonly dependencyRepository: Repository<TaskDependency>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    private readonly dataSource: DataSource,
  ) {}

  async createDependency(
    blockingTaskId: string,
    blockedTaskId: string,
    tenantId?: string | null,
  ): Promise<TaskDependency> {
    if (blockingTaskId === blockedTaskId) {
      throw new BadRequestException(
        'A task cannot depend on itself',
      );
    }

    // Check for circular dependencies
    const wouldCreateCycle = await this.wouldCreateCycle(
      blockingTaskId,
      blockedTaskId,
    );
    if (wouldCreateCycle) {
      throw new BadRequestException(
        'This dependency would create a circular reference',
      );
    }

    const blockingTask = await this.taskRepository.findOne({
      where: { id: blockingTaskId, tenantId: tenantId || undefined },
    });
    const blockedTask = await this.taskRepository.findOne({
      where: { id: blockedTaskId, tenantId: tenantId || undefined },
    });

    if (!blockingTask || !blockedTask) {
      throw new NotFoundException('One or both tasks not found');
    }

    const dependency = new TaskDependency();
    dependency.blockingTaskId = blockingTaskId;
    dependency.blockedTaskId = blockedTaskId;

    return this.dependencyRepository.save(dependency);
  }

  async removeDependency(
    blockingTaskId: string,
    blockedTaskId: string,
  ): Promise<void> {
    await this.dependencyRepository.delete({
      blockingTaskId,
      blockedTaskId,
    });
  }

  async getBlockingTasks(taskId: string): Promise<Task[]> {
    const dependencies = await this.dependencyRepository.find({
      where: { blockedTaskId: taskId },
      relations: ['blockingTask'],
    });
    return dependencies.map((d) => d.blockingTask);
  }

  async getBlockedTasks(taskId: string): Promise<Task[]> {
    const dependencies = await this.dependencyRepository.find({
      where: { blockingTaskId: taskId },
      relations: ['blockedTask'],
    });
    return dependencies.map((d) => d.blockedTask);
  }

  private async wouldCreateCycle(
    blockingTaskId: string,
    blockedTaskId: string,
  ): Promise<boolean> {
    // Check if blockedTask already blocks blockingTask (directly or indirectly)
    const visited = new Set<string>();
    const queue = [blockedTaskId];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      if (currentId === blockingTaskId) {
        return true; // Cycle detected
      }

      // Get all tasks that current task blocks
      const dependencies = await this.dependencyRepository.find({
        where: { blockingTaskId: currentId },
      });

      for (const dep of dependencies) {
        if (!visited.has(dep.blockedTaskId)) {
          queue.push(dep.blockedTaskId);
        }
      }
    }

    return false;
  }
}

