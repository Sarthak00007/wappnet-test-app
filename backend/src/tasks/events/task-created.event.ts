export class TaskCreatedEvent {
  constructor(
    public readonly taskId: string,
    public readonly userId: string,
    public readonly tenantId: string | null,
    public readonly title: string,
  ) {}
}
