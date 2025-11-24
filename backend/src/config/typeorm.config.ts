import { Injectable } from '@nestjs/common';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Task } from '../tasks/entities/task.entity';
import { TaskAssignment } from '../tasks/entities/task-assignment.entity';
import { TaskDependency } from '../tasks/entities/task-dependency.entity';
import { RecurringTask } from '../tasks/entities/recurring-task.entity';
import { TaskTemplate } from '../tasks/entities/task-template.entity';
import { TaskComment } from '../tasks/entities/task-comment.entity';
import { TaskActivity } from '../tasks/entities/task-activity.entity';
import { TaskAttachment } from '../tasks/entities/task-attachment.entity';
import { Tenant } from '../tenants/entities/tenant.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';
import { Session } from '../auth/entities/session.entity';
import { Presence } from '../gateway/entities/presence.entity';
import { Notification } from '../gateway/entities/notification.entity';

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT || '5432', 10),
      username: process.env.DATABASE_USER || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'postgres',
      database: process.env.DATABASE_NAME || 'task_management',
      entities: [
        User,
        Task,
        TaskAssignment,
        TaskDependency,
        RecurringTask,
        TaskTemplate,
        TaskComment,
        TaskActivity,
        TaskAttachment,
        Tenant,
        RefreshToken,
        Session,
        Presence,
        Notification,
      ],
      synchronize: process.env.NODE_ENV !== 'production', // Auto-sync in dev
      logging: process.env.NODE_ENV === 'development',
    };
  }
}
