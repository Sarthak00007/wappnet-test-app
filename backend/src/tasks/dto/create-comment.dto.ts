import { IsString, IsOptional, IsUUID, MinLength } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @MinLength(1)
  content: string;

  @IsUUID()
  @IsOptional()
  parentId?: string; // For nested replies
}

