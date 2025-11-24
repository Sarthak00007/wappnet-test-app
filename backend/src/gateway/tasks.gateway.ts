import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { TasksService } from '../tasks/tasks.service';
import { PresenceService } from './services/presence.service';
import { NotificationService } from './services/notification.service';
import { NotificationType } from './entities/notification.entity';
import { ConflictException } from '@nestjs/common';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userName?: string;
}

interface ViewingTask {
  taskId: string;
  userId: string;
  userName: string;
  socketId: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/tasks',
})
export class TasksGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // In-memory tracking of who's viewing which tasks
  private viewingTasks = new Map<string, Set<ViewingTask>>(); // taskId -> Set of viewers

  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
    private tasksService: TasksService,
    private presenceService: PresenceService,
    private notificationService: NotificationService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth.token ||
        client.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET || 'your-secret-key',
      });

      const user = await this.usersService.findOne(payload.sub);
      if (!user) {
        client.disconnect();
        return;
      }

      client.userId = payload.sub;
      client.userName = user.name;

      // Join user-specific room
      client.join(`user:${payload.sub}`);

      // Update presence
      await this.presenceService.updatePresence(
        payload.sub,
        client.id,
        null,
      );

      // Send pending notifications
      const pendingNotifications =
        await this.notificationService.getPendingNotifications(
          payload.sub,
          client.id,
        );
      for (const notification of pendingNotifications) {
        client.emit('notification', {
          id: notification.id,
          type: notification.type,
          payload: notification.payload,
        });
        await this.notificationService.markAsDelivered(notification.id);
      }

      // Broadcast user online status
      const onlineUsers = await this.presenceService.getOnlineUsers();
      this.server.emit('presence:online', {
        userId: payload.sub,
        userName: user.name,
        onlineUsers: onlineUsers.length,
      });

      console.log(`Client connected: ${client.id} (User: ${payload.sub})`);
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      // Remove from all viewing lists
      for (const [taskId, viewers] of this.viewingTasks.entries()) {
        viewers.forEach((viewer) => {
          if (viewer.socketId === client.id) {
            viewers.delete(viewer);
            // Notify others that user stopped viewing
            this.server.to(`task:${taskId}`).emit('task:viewing:stopped', {
              userId: client.userId,
              userName: client.userName,
            });
          }
        });
        if (viewers.size === 0) {
          this.viewingTasks.delete(taskId);
        }
      }

      // Remove presence
      await this.presenceService.removePresence(client.id);

      // Broadcast user offline status
      const onlineUsers = await this.presenceService.getOnlineUsers();
      this.server.emit('presence:offline', {
        userId: client.userId,
        onlineUsers: onlineUsers.length,
      });
    }

    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('task:viewing:start')
  async handleStartViewing(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId: string },
  ) {
    if (!client.userId || !client.userName) {
      return { error: 'Unauthorized' };
    }

    try {
      // Verify task exists and user has access
      const task = await this.tasksService.findOne(
        data.taskId,
        client.userId,
      );

      if (!task) {
        return { error: 'Task not found' };
      }

      // Join task-specific room
      client.join(`task:${data.taskId}`);

      // Update presence
      await this.presenceService.updatePresence(
        client.userId,
        client.id,
        data.taskId,
      );

      // Track viewing
      if (!this.viewingTasks.has(data.taskId)) {
        this.viewingTasks.set(data.taskId, new Set());
      }
      const viewers = this.viewingTasks.get(data.taskId)!;
      viewers.add({
        taskId: data.taskId,
        userId: client.userId,
        userName: client.userName,
        socketId: client.id,
      });

      // Get current viewers
      const currentViewers = Array.from(viewers).map((v) => ({
        userId: v.userId,
        userName: v.userName,
      }));

      // Notify others
      client.to(`task:${data.taskId}`).emit('task:viewing:started', {
        userId: client.userId,
        userName: client.userName,
        viewers: currentViewers,
      });

      return {
        success: true,
        viewers: currentViewers,
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('task:viewing:stop')
  async handleStopViewing(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId: string },
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    try {
      // Leave task room
      client.leave(`task:${data.taskId}`);

      // Update presence
      await this.presenceService.updatePresence(
        client.userId,
        client.id,
        null,
      );

      // Remove from viewing list
      const viewers = this.viewingTasks.get(data.taskId);
      if (viewers) {
        viewers.forEach((viewer) => {
          if (viewer.socketId === client.id) {
            viewers.delete(viewer);
          }
        });
        if (viewers.size === 0) {
          this.viewingTasks.delete(data.taskId);
        }
      }

      // Notify others
      client.to(`task:${data.taskId}`).emit('task:viewing:stopped', {
        userId: client.userId,
        userName: client.userName,
      });

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('task:create')
  async handleTaskCreate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { title: string; description?: string },
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    try {
      const task = await this.tasksService.create(
        { title: data.title, description: data.description },
        client.userId,
      );

      // Create notification
      await this.notificationService.create(
        client.userId,
        NotificationType.TASK_CREATED,
        { task },
        client.id,
      );

      // Broadcast to the user's room
      this.server.to(`user:${client.userId}`).emit('task:created', {
        ...task,
        version: task.version || 0,
      });

      return { success: true, task };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('task:update')
  async handleTaskUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      id: string;
      title?: string;
      description?: string;
      completed?: boolean;
      status?: string;
      version?: number;
    },
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    try {
      const task = await this.tasksService.update(
        data.id,
        {
          title: data.title,
          description: data.description,
          completed: data.completed,
          status: data.status,
          version: data.version,
        },
        client.userId,
      );

      // Create notification
      await this.notificationService.create(
        client.userId,
        NotificationType.TASK_UPDATED,
        { task },
        client.id,
      );

      // Broadcast to the user's room and task room
      const updatePayload = {
        ...task,
        version: task.version || 0,
      };
      this.server.to(`user:${client.userId}`).emit('task:updated', updatePayload);
      this.server.to(`task:${data.id}`).emit('task:updated', updatePayload);

      return { success: true, task: updatePayload };
    } catch (error) {
      if (error instanceof ConflictException) {
        // Optimistic locking conflict
        const currentTask = await this.tasksService.findOne(
          data.id,
          client.userId,
        );
        if (currentTask) {
          // Create conflict notification
          await this.notificationService.create(
            client.userId,
            NotificationType.CONFLICT_DETECTED,
            {
              taskId: data.id,
              attemptedVersion: data.version,
              currentVersion: currentTask.version || 0,
              currentTask,
            },
            client.id,
          );

          // Emit conflict event
          client.emit('task:conflict', {
            taskId: data.id,
            attemptedVersion: data.version,
            currentVersion: currentTask.version || 0,
            currentTask: {
              ...currentTask,
              version: currentTask.version || 0,
            },
          });
        }
        return { error: error.message, conflict: true };
      }
      return { error: error.message };
    }
  }

  @SubscribeMessage('task:delete')
  async handleTaskDelete(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { id: string },
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    try {
      await this.tasksService.remove(data.id, client.userId);

      // Create notification
      await this.notificationService.create(
        client.userId,
        NotificationType.TASK_DELETED,
        { taskId: data.id },
        client.id,
      );

      // Broadcast to the user's room and task room
      this.server.to(`user:${client.userId}`).emit('task:deleted', {
        id: data.id,
      });
      this.server.to(`task:${data.id}`).emit('task:deleted', {
        id: data.id,
      });

      // Clean up viewing list
      this.viewingTasks.delete(data.id);

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('notification:acknowledge')
  async handleNotificationAcknowledge(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { notificationId: string },
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    try {
      await this.notificationService.acknowledge(data.notificationId);
      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('presence:get')
  async handleGetPresence(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId?: string },
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    try {
      const onlineUsers = await this.presenceService.getOnlineUsers(
        data.taskId,
      );
      return { success: true, onlineUsers };
    } catch (error) {
      return { error: error.message };
    }
  }

  // Collaborative Editing Events
  @SubscribeMessage('task:editing:start')
  async handleStartEditing(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId: string },
  ) {
    if (!client.userId || !client.userName) {
      return { error: 'Unauthorized' };
    }

    try {
      // Verify task exists and user has access
      const task = await this.tasksService.findOne(
        data.taskId,
        client.userId,
      );

      if (!task) {
        return { error: 'Task not found' };
      }

      // Join task editing room
      client.join(`task:${data.taskId}:editing`);

      // Notify others
      client.to(`task:${data.taskId}:editing`).emit('task:editing:user:started', {
        userId: client.userId,
        userName: client.userName,
      });

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('task:editing:stop')
  async handleStopEditing(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId: string },
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    try {
      // Leave task editing room
      client.leave(`task:${data.taskId}:editing`);

      // Notify others
      client.to(`task:${data.taskId}:editing`).emit('task:editing:user:stopped', {
        userId: client.userId,
        userName: client.userName,
      });

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('task:editing:cursor')
  async handleCursorUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId: string; position: number },
  ) {
    if (!client.userId || !client.userName) {
      return { error: 'Unauthorized' };
    }

    // Broadcast cursor position to others (not back to sender)
    client.to(`task:${data.taskId}:editing`).emit('task:editing:cursor:update', {
      userId: client.userId,
      userName: client.userName,
      position: data.position,
    });

    return { success: true };
  }

  @SubscribeMessage('task:editing:content')
  async handleContentUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId: string; content: string },
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    // Broadcast content changes to others (for real-time preview)
    client.to(`task:${data.taskId}:editing`).emit('task:editing:content:update', {
      userId: client.userId,
      userName: client.userName,
      content: data.content,
    });

    return { success: true };
  }

  // Method to broadcast task changes (called from TasksService or event handlers)
  broadcastTaskCreated(userId: string, task: any) {
    this.server.to(`user:${userId}`).emit('task:created', {
      ...task,
      version: task.version || 0,
    });
  }

  broadcastTaskUpdated(userId: string, task: any) {
    const updatePayload = {
      ...task,
      version: task.version || 0,
    };
    this.server.to(`user:${userId}`).emit('task:updated', updatePayload);
    this.server.to(`task:${task.id}`).emit('task:updated', updatePayload);
  }

  broadcastTaskDeleted(userId: string, taskId: string) {
    this.server.to(`user:${userId}`).emit('task:deleted', { id: taskId });
    this.server.to(`task:${taskId}`).emit('task:deleted', { id: taskId });
  }
}
