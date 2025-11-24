import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskAttachment } from '../entities/task-attachment.entity';
import { Task } from '../entities/task.entity';
import { TaskActivityService } from './task-activity.service';
import { ActivityType } from '../entities/task-activity.entity';
import * as path from 'path';
import * as fs from 'fs/promises';
import { randomBytes } from 'crypto';

@Injectable()
export class TaskAttachmentService {
  private readonly uploadDir = process.env.UPLOAD_DIR || './uploads';

  constructor(
    @InjectRepository(TaskAttachment)
    private readonly attachmentRepository: Repository<TaskAttachment>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    private readonly activityService: TaskActivityService,
  ) {
    // Ensure upload directory exists
    this.ensureUploadDir();
  }

  private async ensureUploadDir() {
    try {
      await fs.mkdir(this.uploadDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create upload directory:', error);
    }
  }

  async uploadAttachment(
    taskId: string,
    userId: string,
    file: Express.Multer.File,
    tenantId?: string | null,
  ): Promise<TaskAttachment> {
    const task = await this.taskRepository.findOne({
      where: { id: taskId, tenantId: tenantId || undefined },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Generate unique filename
    const fileExtension = path.extname(file.originalname);
    const uniqueId = randomBytes(16).toString('hex');
    const uniqueFilename = `${Date.now()}-${uniqueId}${fileExtension}`;
    const filePath = path.join(this.uploadDir, uniqueFilename);

    // Save file
    await fs.writeFile(filePath, file.buffer);

    // Generate URL (in production, this would be an S3 URL or similar)
    const url = `/uploads/${uniqueFilename}`;

    // Create thumbnail for images (simplified - in production use sharp or similar)
    let thumbnailUrl: string | null = null;
    if (file.mimetype.startsWith('image/')) {
      thumbnailUrl = url; // For now, use same URL
    }

    const attachment = this.attachmentRepository.create({
      taskId,
      userId,
      filename: uniqueFilename,
      originalFilename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url,
      thumbnailUrl,
    });

    const savedAttachment = await this.attachmentRepository.save(attachment);

    // Create activity log
    await this.activityService.createActivity(
      taskId,
      userId,
      ActivityType.ATTACHMENT_ADDED,
      {
        attachmentId: savedAttachment.id,
        filename: file.originalname,
      },
    );

    return this.attachmentRepository.findOne({
      where: { id: savedAttachment.id },
      relations: ['user'],
    });
  }

  async getTaskAttachments(taskId: string): Promise<TaskAttachment[]> {
    return this.attachmentRepository.find({
      where: { taskId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async deleteAttachment(
    attachmentId: string,
    userId: string,
  ): Promise<void> {
    const attachment = await this.attachmentRepository.findOne({
      where: { id: attachmentId },
      relations: ['task'],
    });

    if (!attachment) {
      throw new NotFoundException('Attachment not found');
    }

    if (attachment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own attachments');
    }

    // Delete file from filesystem
    try {
      const filePath = path.join(this.uploadDir, attachment.filename);
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Failed to delete file:', error);
    }

    // Create activity log
    await this.activityService.createActivity(
      attachment.taskId,
      userId,
      ActivityType.ATTACHMENT_REMOVED,
      {
        attachmentId: attachment.id,
        filename: attachment.originalFilename,
      },
    );

    await this.attachmentRepository.softDelete(attachmentId);
  }
}

