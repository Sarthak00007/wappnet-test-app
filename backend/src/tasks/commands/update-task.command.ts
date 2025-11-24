export class UpdateTaskCommand {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly tenantId: string | null,
    public readonly title?: string,
    public readonly description?: string,
    public readonly status?: 'todo' | 'in-progress' | 'done',
    public readonly completed?: boolean,
    public readonly version?: number, // For optimistic locking
  ) {}
}
