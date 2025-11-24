import { PartialType } from '@nestjs/mapped-types';
import { CreateTaskDto } from './create-task.dto';
import { IsBoolean, IsOptional, IsString, IsIn, IsNumber, Min } from 'class-validator';

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @IsBoolean()
  @IsOptional()
  completed?: boolean;

  @IsString()
  @IsOptional()
  @IsIn(['todo', 'in-progress', 'done'])
  status?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  version?: number; // For optimistic locking
}
