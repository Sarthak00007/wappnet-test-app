import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Unique,
  Check,
} from 'typeorm';
import { Task } from './task.entity';

@Entity('task_dependencies')
@Unique(['blockingTaskId', 'blockedTaskId'])
@Check(`"blocking_task_id" != "blocked_task_id"`)
export class TaskDependency {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'blocking_task_id' })
  blockingTaskId: string; // Task that blocks

  @Column({ name: 'blocked_task_id' })
  blockedTaskId: string; // Task that is blocked

  @ManyToOne(() => Task, (task) => task.blockingDependencies, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'blocking_task_id' })
  blockingTask: Task;

  @ManyToOne(() => Task, (task) => task.blockedDependencies, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'blocked_task_id' })
  blockedTask: Task;

  @CreateDateColumn()
  createdAt: Date;
}

