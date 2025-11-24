export class TaskUpdatedEvent {
  constructor(
    public readonly taskId: string,
    public readonly userId: string,
    public readonly tenantId: string | null,
    public readonly changes: {
      title?: string;
      description?: string;
      status?: string;
      completed?: boolean;
    },
  ) {}
}
