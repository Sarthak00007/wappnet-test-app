import { IsString, IsOptional, IsObject } from 'class-validator';
import { MinLength } from 'class-validator';

export class CreateTemplateDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @MinLength(1)
  title: string; // Template with variables like "{{projectName}} - Review"

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  @IsOptional()
  defaultVariables?: Record<string, string>;
}

