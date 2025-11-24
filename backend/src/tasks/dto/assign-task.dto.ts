import { IsArray, IsUUID, IsOptional, IsBoolean } from 'class-validator';

export class AssignTaskDto {
  @IsArray()
  @IsUUID('4', { each: true })
  userIds: string[];

  @IsBoolean()
  @IsOptional()
  isOwner?: boolean;
}

