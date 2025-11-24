export class TaskDeletedEvent {
  constructor(
    public readonly taskId: string,
    public readonly userId: string,
    public readonly tenantId: string | null,
  ) {}
}
