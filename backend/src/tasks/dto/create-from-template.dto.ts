import { IsUUID, IsObject, IsOptional } from 'class-validator';

export class CreateFromTemplateDto {
  @IsUUID('4')
  templateId: string;

  @IsObject()
  @IsOptional()
  variables?: Record<string, string>; // Override template variables
}

