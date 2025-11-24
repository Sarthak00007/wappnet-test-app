export class GetAllTasksQuery {
  constructor(
    public readonly userId: string,
    public readonly tenantId: string | null,
  ) {}
}
