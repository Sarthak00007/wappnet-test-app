export class CreateTaskCommand {
  constructor(
    public readonly title: string,
    public readonly description: string | null,
    public readonly userId: string,
    public readonly tenantId: string | null,
  ) {}
}
