import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskComment } from '../entities/task-comment.entity';
import { Task } from '../entities/task.entity';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { UpdateCommentDto } from '../dto/update-comment.dto';
import { TaskActivityService } from './task-activity.service';
import { ActivityType } from '../entities/task-activity.entity';

@Injectable()
export class TaskCommentService {
  constructor(
    @InjectRepository(TaskComment)
    private readonly commentRepository: Repository<TaskComment>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    private readonly activityService: TaskActivityService,
  ) {}

  async createComment(
    taskId: string,
    userId: string,
    createCommentDto: CreateCommentDto,
    tenantId?: string | null,
  ): Promise<TaskComment> {
    const task = await this.taskRepository.findOne({
      where: { id: taskId, tenantId: tenantId || undefined },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // If parentId is provided, verify it exists and belongs to the same task
    if (createCommentDto.parentId) {
      const parent = await this.commentRepository.findOne({
        where: { id: createCommentDto.parentId, taskId },
      });
      if (!parent) {
        throw new NotFoundException('Parent comment not found');
      }
    }

    const comment = this.commentRepository.create({
      taskId,
      userId,
      content: createCommentDto.content,
      parentId: createCommentDto.parentId || null,
    });

    const savedComment = await this.commentRepository.save(comment);

    // Create activity log
    await this.activityService.createActivity(
      taskId,
      userId,
      ActivityType.COMMENT_ADDED,
      { commentId: savedComment.id },
    );

    return this.commentRepository.findOne({
      where: { id: savedComment.id },
      relations: ['user', 'parent', 'replies'],
    });
  }

  async getTaskComments(taskId: string): Promise<TaskComment[]> {
    return this.commentRepository.find({
      where: { taskId, parentId: null }, // Only top-level comments
      relations: ['user', 'replies', 'replies.user'],
      order: { createdAt: 'ASC' },
    });
  }

  async updateComment(
    commentId: string,
    userId: string,
    updateCommentDto: UpdateCommentDto,
  ): Promise<TaskComment> {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
      relations: ['task'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    comment.content = updateCommentDto.content;
    return this.commentRepository.save(comment);
  }

  async deleteComment(commentId: string, userId: string): Promise<void> {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
      relations: ['task'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentRepository.softDelete(commentId);
  }
}

