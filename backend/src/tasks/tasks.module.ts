import { Module, forwardRef } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { Task } from './entities/task.entity';
import { TaskAssignment } from './entities/task-assignment.entity';
import { TaskDependency } from './entities/task-dependency.entity';
import { RecurringTask } from './entities/recurring-task.entity';
import { TaskTemplate } from './entities/task-template.entity';
import { TaskComment } from './entities/task-comment.entity';
import { TaskActivity } from './entities/task-activity.entity';
import { TaskAttachment } from './entities/task-attachment.entity';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { User } from '../users/entities/user.entity';
import { TaskRepository } from './repositories/task.repository';
import { TaskAssignmentService } from './services/task-assignment.service';
import { TaskDependencyService } from './services/task-dependency.service';
import { RecurringTaskService } from './services/recurring-task.service';
import { TaskTemplateService } from './services/task-template.service';
import { TaskCommentService } from './services/task-comment.service';
import { TaskActivityService } from './services/task-activity.service';
import { TaskAttachmentService } from './services/task-attachment.service';
import { GatewayModule } from '../gateway/gateway.module';

// Command Handlers
import { CreateTaskHandler } from './handlers/create-task.handler';
import { UpdateTaskHandler } from './handlers/update-task.handler';
import { DeleteTaskHandler } from './handlers/delete-task.handler';
import { PermanentDeleteTaskHandler } from './handlers/permanent-delete-task.handler';

// Query Handlers
import { GetTaskHandler } from './handlers/get-task.handler';
import { GetAllTasksHandler } from './handlers/get-all-tasks.handler';

// Event Handlers
import { TaskCreatedHandler } from './handlers/task-created.handler';
import { TaskUpdatedHandler } from './handlers/task-updated.handler';
import { TaskDeletedHandler } from './handlers/task-deleted.handler';

const CommandHandlers = [
  CreateTaskHandler,
  UpdateTaskHandler,
  DeleteTaskHandler,
  PermanentDeleteTaskHandler,
];

const QueryHandlers = [GetTaskHandler, GetAllTasksHandler];

const EventHandlers = [
  TaskCreatedHandler,
  TaskUpdatedHandler,
  TaskDeletedHandler,
];

@Module({
  imports: [
    CqrsModule,
    ScheduleModule,
    TypeOrmModule.forFeature([
      Task,
      TaskAssignment,
      TaskDependency,
      RecurringTask,
      TaskTemplate,
      TaskComment,
      TaskActivity,
      TaskAttachment,
      User,
    ]),
    AuthModule,
    UsersModule,
    forwardRef(() => GatewayModule), // Use forwardRef to avoid circular dependency
  ],
  controllers: [TasksController],
  providers: [
    TasksService,
    TaskRepository,
    TaskAssignmentService,
    TaskDependencyService,
    RecurringTaskService,
    TaskTemplateService,
    TaskCommentService,
    TaskActivityService,
    TaskAttachmentService,
    {
      provide: 'ITaskRepository',
      useClass: TaskRepository,
    },
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
  exports: [TasksService],
})
export class TasksModule {}
