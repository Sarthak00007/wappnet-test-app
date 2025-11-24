// Domain Entity - Pure business logic, no infrastructure dependencies
export class TaskDomain {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string | null,
    public readonly completed: boolean,
    public readonly status: 'todo' | 'in-progress' | 'done',
    public readonly userId: string,
    public readonly tenantId: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly version: number = 0,
  ) {}

  static create(
    title: string,
    description: string | null,
    userId: string,
    tenantId: string | null,
  ): {
    id?: string;
    title: string;
    description: string | null;
    completed: boolean;
    status: 'todo' | 'in-progress' | 'done';
    userId: string;
    tenantId: string | null;
    createdAt: Date;
    updatedAt: Date;
    version: number;
  } {
    const now = new Date();
    return {
      title,
      description,
      completed: false,
      status: 'todo',
      userId,
      tenantId,
      createdAt: now,
      updatedAt: now,
      version: 0,
    };
  }

  markAsCompleted(): TaskDomain {
    return new TaskDomain(
      this.id,
      this.title,
      this.description,
      true,
      'done',
      this.userId,
      this.tenantId,
      this.createdAt,
      new Date(),
      this.version + 1,
    );
  }

  updateStatus(status: 'todo' | 'in-progress' | 'done'): TaskDomain {
    return new TaskDomain(
      this.id,
      this.title,
      this.description,
      status === 'done' ? true : this.completed,
      status,
      this.userId,
      this.tenantId,
      this.createdAt,
      new Date(),
      this.version + 1,
    );
  }

  updateTitleAndDescription(
    title: string,
    description: string | null,
  ): TaskDomain {
    return new TaskDomain(
      this.id,
      title,
      description,
      this.completed,
      this.status,
      this.userId,
      this.tenantId,
      this.createdAt,
      new Date(),
      this.version + 1,
    );
  }

  belongsToTenant(tenantId: string | null): boolean {
    if (!tenantId) return true; // No tenant restriction
    return this.tenantId === tenantId;
  }

  belongsToUser(userId: string): boolean {
    return this.userId === userId;
  }
}
