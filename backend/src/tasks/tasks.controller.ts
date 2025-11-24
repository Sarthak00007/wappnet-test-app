import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  Request,
  Query,
  UploadedFile,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TasksService } from './tasks.service';
import { TaskAssignmentService } from './services/task-assignment.service';
import { TaskDependencyService } from './services/task-dependency.service';
import { RecurringTaskService } from './services/recurring-task.service';
import { TaskTemplateService } from './services/task-template.service';
import { TaskCommentService } from './services/task-comment.service';
import { TaskActivityService } from './services/task-activity.service';
import { TaskAttachmentService } from './services/task-attachment.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { CreateDependencyDto } from './dto/create-dependency.dto';
import { CreateRecurringTaskDto } from './dto/create-recurring-task.dto';
import { CreateTemplateDto } from './dto/create-template.dto';
import { CreateFromTemplateDto } from './dto/create-from-template.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import {
  BulkUpdateDto,
  BulkDeleteDto,
  BulkAssignDto,
} from './dto/bulk-operations.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { Tenant } from '../common/decorators/tenant.decorator';
import { TenantInterceptor } from '../common/interceptors/tenant.interceptor';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(TenantInterceptor)
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly assignmentService: TaskAssignmentService,
    private readonly dependencyService: TaskDependencyService,
    private readonly recurringTaskService: RecurringTaskService,
    private readonly templateService: TaskTemplateService,
    private readonly commentService: TaskCommentService,
    private readonly activityService: TaskActivityService,
    private readonly attachmentService: TaskAttachmentService,
  ) {}

  @Post()
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  create(
    @Body() createTaskDto: CreateTaskDto,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.tasksService.create(createTaskDto, req.user.id, tenantId);
  }

  @Get()
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  findAll(@Request() req, @Tenant() tenantId: string | null) {
    return this.tasksService.findAll(req.user.id, tenantId);
  }

  @Get(':id')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  findOne(
    @Param('id') id: string,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.tasksService.findOne(id, req.user.id, tenantId);
  }

  @Patch(':id')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.tasksService.update(id, updateTaskDto, req.user.id, tenantId);
  }

  @Delete(':id')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  remove(
    @Param('id') id: string,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    // Soft delete
    return this.tasksService.remove(id, req.user.id, tenantId);
  }

  @Delete(':id/permanent')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  permanentDelete(
    @Param('id') id: string,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    // Hard delete (permanent)
    return this.tasksService.permanentDelete(id, req.user.id, tenantId);
  }

  // Bulk Operations
  @Post('bulk/update')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  bulkUpdate(
    @Body() bulkUpdateDto: BulkUpdateDto,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.tasksService.bulkUpdate(
      bulkUpdateDto.taskIds,
      bulkUpdateDto.updates,
      req.user.id,
      tenantId,
    );
  }

  @Post('bulk/delete')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  bulkDelete(
    @Body() bulkDeleteDto: BulkDeleteDto,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.tasksService.bulkDelete(
      bulkDeleteDto.taskIds,
      req.user.id,
      tenantId,
    );
  }

  @Post('bulk/assign')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  bulkAssign(
    @Body() bulkAssignDto: BulkAssignDto,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return Promise.all(
      bulkAssignDto.taskIds.map((taskId) =>
        this.assignmentService.assignUsers(
          taskId,
          bulkAssignDto.assignment.userIds,
          tenantId,
        ),
      ),
    );
  }

  // Task Assignments
  @Post(':id/assign')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  assignTask(
    @Param('id') id: string,
    @Body() assignTaskDto: AssignTaskDto,
    @Tenant() tenantId: string | null,
  ) {
    return this.assignmentService.assignUsers(
      id,
      assignTaskDto.userIds,
      tenantId,
    );
  }

  @Get(':id/assignments')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  getAssignments(@Param('id') id: string) {
    return this.assignmentService.getTaskAssignments(id);
  }

  @Delete(':id/assignments/:userId')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  removeAssignment(
    @Param('id') taskId: string,
    @Param('userId') userId: string,
  ) {
    return this.assignmentService.removeAssignment(taskId, userId);
  }

  // Task Dependencies
  @Post(':id/dependencies')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  createDependency(
    @Param('id') blockingTaskId: string,
    @Body() createDependencyDto: CreateDependencyDto,
    @Tenant() tenantId: string | null,
  ) {
    return this.dependencyService.createDependency(
      blockingTaskId,
      createDependencyDto.blockedTaskId,
      tenantId,
    );
  }

  @Get(':id/blocking')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  getBlockingTasks(@Param('id') id: string) {
    return this.dependencyService.getBlockingTasks(id);
  }

  @Get(':id/blocked')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  getBlockedTasks(@Param('id') id: string) {
    return this.dependencyService.getBlockedTasks(id);
  }

  @Delete(':id/dependencies/:blockedTaskId')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  removeDependency(
    @Param('id') blockingTaskId: string,
    @Param('blockedTaskId') blockedTaskId: string,
  ) {
    return this.dependencyService.removeDependency(
      blockingTaskId,
      blockedTaskId,
    );
  }

  // Recurring Tasks
  @Post(':id/recurring')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  createRecurringTask(
    @Param('id') taskId: string,
    @Body() createRecurringTaskDto: CreateRecurringTaskDto,
    @Tenant() tenantId: string | null,
  ) {
    return this.recurringTaskService.createRecurringTask(
      taskId,
      createRecurringTaskDto.cronExpression,
      createRecurringTaskDto.maxOccurrences,
      tenantId,
    );
  }

  @Patch('recurring/:id')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  updateRecurringTask(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateRecurringTaskDto>,
  ) {
    return this.recurringTaskService.updateRecurringTask(
      id,
      updateDto.cronExpression,
      updateDto.isActive,
      updateDto.maxOccurrences,
    );
  }

  @Delete('recurring/:id')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  deleteRecurringTask(@Param('id') id: string) {
    return this.recurringTaskService.deleteRecurringTask(id);
  }

  // Task Templates
  @Post('templates')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  createTemplate(
    @Body() createTemplateDto: CreateTemplateDto,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.templateService.createTemplate(
      createTemplateDto.name,
      createTemplateDto.title,
      createTemplateDto.description || null,
      req.user.id,
      tenantId,
      createTemplateDto.defaultVariables,
    );
  }

  @Get('templates')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  getTemplates(@Request() req, @Tenant() tenantId: string | null) {
    return this.templateService.getTemplates(req.user.id, tenantId);
  }

  @Get('templates/:id')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  getTemplate(@Param('id') id: string, @Tenant() tenantId: string | null) {
    return this.templateService.getTemplate(id, tenantId);
  }

  @Post('templates/:id/create-task')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  createTaskFromTemplate(
    @Param('id') templateId: string,
    @Body() createFromTemplateDto: CreateFromTemplateDto,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.templateService.createTaskFromTemplate(
      templateId,
      req.user.id,
      tenantId,
      createFromTemplateDto.variables,
    );
  }

  @Patch('templates/:id')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  updateTemplate(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateTemplateDto>,
  ) {
    return this.templateService.updateTemplate(
      id,
      updateDto.name,
      updateDto.title,
      updateDto.description,
      updateDto.defaultVariables,
    );
  }

  @Delete('templates/:id')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  deleteTemplate(@Param('id') id: string) {
    return this.templateService.deleteTemplate(id);
  }

  // Task Comments
  @Post(':id/comments')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  createComment(
    @Param('id') taskId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.commentService.createComment(
      taskId,
      req.user.id,
      createCommentDto,
      tenantId,
    );
  }

  @Get(':id/comments')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  getComments(@Param('id') taskId: string) {
    return this.commentService.getTaskComments(taskId);
  }

  @Patch('comments/:commentId')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  updateComment(
    @Param('commentId') commentId: string,
    @Body() updateCommentDto: UpdateCommentDto,
    @Request() req,
  ) {
    return this.commentService.updateComment(
      commentId,
      req.user.id,
      updateCommentDto,
    );
  }

  @Delete('comments/:commentId')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  deleteComment(@Param('commentId') commentId: string, @Request() req) {
    return this.commentService.deleteComment(commentId, req.user.id);
  }

  // Task Activities
  @Get(':id/activities')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  getActivities(
    @Param('id') taskId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.activityService.getTaskActivities(taskId, page, limit);
  }

  // Task Attachments
  @Post(':id/attachments')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  @UseInterceptors(FileInterceptor('file'))
  uploadAttachment(
    @Param('id') taskId: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
    @Tenant() tenantId: string | null,
  ) {
    return this.attachmentService.uploadAttachment(
      taskId,
      req.user.id,
      file,
      tenantId,
    );
  }

  @Get(':id/attachments')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  getAttachments(@Param('id') taskId: string) {
    return this.attachmentService.getTaskAttachments(taskId);
  }

  @Delete('attachments/:attachmentId')
  @Roles(Role.USER, Role.ADMIN, Role.MANAGER)
  deleteAttachment(
    @Param('attachmentId') attachmentId: string,
    @Request() req,
  ) {
    return this.attachmentService.deleteAttachment(attachmentId, req.user.id);
  }
}
