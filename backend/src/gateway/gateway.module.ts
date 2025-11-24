import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksGateway } from './tasks.gateway';
import { UsersModule } from '../users/users.module';
import { TasksModule } from '../tasks/tasks.module';
import { AuthModule } from '../auth/auth.module';
import { PresenceService } from './services/presence.service';
import { NotificationService } from './services/notification.service';
import { Presence } from './entities/presence.entity';
import { Notification } from './entities/notification.entity';
import { PresenceCleanupTask } from './tasks/presence-cleanup.task';

@Module({
  imports: [
    ScheduleModule,
    TypeOrmModule.forFeature([Presence, Notification]),
    UsersModule,
    forwardRef(() => TasksModule), // Use forwardRef to break circular dependency
    AuthModule, // Import AuthModule to use the global JwtModule instance
  ],
  providers: [
    TasksGateway,
    PresenceService,
    NotificationService,
    PresenceCleanupTask,
  ],
  exports: [TasksGateway, PresenceService, NotificationService],
})
export class GatewayModule {}
