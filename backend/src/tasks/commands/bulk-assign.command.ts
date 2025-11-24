export class BulkAssignCommand {
  constructor(
    public readonly taskIds: string[],
    public readonly userIds: string[],
    public readonly userId: string,
    public readonly tenantId: string | null,
  ) {}
}

