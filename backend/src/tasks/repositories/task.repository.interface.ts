import { TaskDomain } from '../domain/task.domain';

// Type for creating a new task - only data properties, no methods
export type NewTaskDomain = {
  id?: string;
  title: string;
  description: string | null;
  completed: boolean;
  status: 'todo' | 'in-progress' | 'done';
  userId: string;
  tenantId: string | null;
  createdAt: Date;
  updatedAt: Date;
  version?: number;
};

export interface ITaskRepository {
  findById(id: string, tenantId?: string | null, includeDeleted?: boolean): Promise<TaskDomain | null>;
  findAll(userId: string, tenantId?: string | null): Promise<TaskDomain[]>;
  findByIds(ids: string[], tenantId?: string | null): Promise<TaskDomain[]>;
  save(task: TaskDomain | NewTaskDomain): Promise<TaskDomain>;
  delete(id: string, tenantId?: string | null): Promise<void>;
  restore(id: string, tenantId?: string | null): Promise<void>;
  hardDelete(id: string, tenantId?: string | null): Promise<void>;
}
