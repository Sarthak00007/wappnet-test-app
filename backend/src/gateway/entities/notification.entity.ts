import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum NotificationType {
  TASK_UPDATED = 'task:updated',
  TASK_CREATED = 'task:created',
  TASK_DELETED = 'task:deleted',
  COLLABORATOR_JOINED = 'collaborator:joined',
  CONFLICT_DETECTED = 'conflict:detected',
}

export enum NotificationStatus {
  PENDING = 'pending',
  DELIVERED = 'delivered',
  ACKNOWLEDGED = 'acknowledged',
  FAILED = 'failed',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column({ type: 'jsonb' })
  payload: Record<string, any>;

  @Column({
    type: 'enum',
    enum: NotificationStatus,
    default: NotificationStatus.PENDING,
  })
  status: NotificationStatus;

  @Column({ name: 'socket_id', nullable: true })
  socketId: string | null; // Socket that should receive this

  @Column({ name: 'acknowledged_at', nullable: true })
  acknowledgedAt: Date | null;

  @Column({ name: 'delivered_at', nullable: true })
  deliveredAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

