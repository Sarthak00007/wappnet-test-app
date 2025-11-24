import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Task } from './task.entity';

@Entity('recurring_tasks')
export class RecurringTask {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'task_id', unique: true })
  taskId: string;

  @Column({ type: 'varchar', length: 100 })
  cronExpression: string; // e.g., "0 9 * * 1" for every Monday at 9 AM

  @Column({ type: 'timestamp', nullable: true })
  nextRunAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  lastRunAt: Date | null;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: null, nullable: true })
  maxOccurrences: number | null; // null = infinite

  @Column({ type: 'int', default: 0 })
  currentOccurrences: number;

  @ManyToOne(() => Task, (task) => task.recurringConfigs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'task_id' })
  task: Task;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

