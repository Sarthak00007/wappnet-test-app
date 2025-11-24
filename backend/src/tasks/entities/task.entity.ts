import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { TaskAssignment } from './task-assignment.entity';
import { TaskDependency } from './task-dependency.entity';
import { RecurringTask } from './recurring-task.entity';
import { TaskComment } from './task-comment.entity';
import { TaskAttachment } from './task-attachment.entity';
import { TaskActivity } from './task-activity.entity';

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: false })
  completed: boolean;

  @Column({ type: 'varchar', default: 'todo', length: 20 })
  status: string; // 'todo', 'in-progress', 'done'

  @Column({ default: 0 })
  version: number; // For optimistic locking

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'tenant_id', nullable: true })
  tenantId: string;

  @ManyToOne(() => User, (user) => user.tasks)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => TaskAssignment, (assignment) => assignment.task, {
    cascade: true,
  })
  assignments: TaskAssignment[];

  @OneToMany(() => TaskDependency, (dependency) => dependency.blockingTask, {
    cascade: true,
  })
  blockingDependencies: TaskDependency[];

  @OneToMany(() => TaskDependency, (dependency) => dependency.blockedTask, {
    cascade: true,
  })
  blockedDependencies: TaskDependency[];

  @OneToMany(() => RecurringTask, (recurring) => recurring.task, {
    cascade: true,
  })
  recurringConfigs: RecurringTask[];

  @OneToMany(() => TaskComment, (comment) => comment.task, {
    cascade: true,
  })
  comments: TaskComment[];

  @OneToMany(() => TaskAttachment, (attachment) => attachment.task, {
    cascade: true,
  })
  attachments: TaskAttachment[];

  @OneToMany(() => TaskActivity, (activity) => activity.task, {
    cascade: true,
  })
  activities: TaskActivity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}
