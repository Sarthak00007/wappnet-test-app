import { IsUUID } from 'class-validator';

export class CreateDependencyDto {
  @IsUUID('4')
  blockedTaskId: string; // Task that will be blocked by this task
}

