import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { TaskAssignment } from '../entities/task-assignment.entity';
import { Task } from '../entities/task.entity';
import { User } from '../../users/entities/user.entity';

@Injectable()
export class TaskAssignmentService {
  constructor(
    @InjectRepository(TaskAssignment)
    private readonly assignmentRepository: Repository<TaskAssignment>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async assignUsers(
    taskId: string,
    userIds: string[],
    tenantId?: string | null,
  ): Promise<TaskAssignment[]> {
    const task = await this.taskRepository.findOne({
      where: { id: taskId, tenantId: tenantId || undefined },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Verify all users exist
    const users = await this.userRepository.find({
      where: { id: In(userIds) },
    });
    if (users.length !== userIds.length) {
      throw new NotFoundException('One or more users not found');
    }

    // Remove existing assignments for this task
    await this.assignmentRepository.delete({ taskId });

    // Create new assignments
    const assignments = userIds.map((userId) => {
      const assignment = new TaskAssignment();
      assignment.taskId = taskId;
      assignment.userId = userId;
      assignment.isOwner = userId === task.userId;
      return assignment;
    });

    return this.assignmentRepository.save(assignments);
  }

  async getTaskAssignments(taskId: string): Promise<TaskAssignment[]> {
    return this.assignmentRepository.find({
      where: { taskId },
      relations: ['user'],
    });
  }

  async removeAssignment(taskId: string, userId: string): Promise<void> {
    await this.assignmentRepository.delete({ taskId, userId });
  }

  async getAssignedTasks(userId: string): Promise<Task[]> {
    const assignments = await this.assignmentRepository.find({
      where: { userId },
      relations: ['task'],
    });
    return assignments.map((a) => a.task);
  }
}

