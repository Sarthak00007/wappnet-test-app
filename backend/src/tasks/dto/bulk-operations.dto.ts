import { IsArray, IsUUID, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { UpdateTaskDto } from './update-task.dto';
import { AssignTaskDto } from './assign-task.dto';

export class BulkUpdateDto {
  @IsArray()
  @IsUUID('4', { each: true })
  taskIds: string[];

  @ValidateNested()
  @Type(() => UpdateTaskDto)
  updates: UpdateTaskDto;
}

export class BulkDeleteDto {
  @IsArray()
  @IsUUID('4', { each: true })
  taskIds: string[];
}

export class BulkAssignDto {
  @IsArray()
  @IsUUID('4', { each: true })
  taskIds: string[];

  @ValidateNested()
  @Type(() => AssignTaskDto)
  assignment: AssignTaskDto;
}

