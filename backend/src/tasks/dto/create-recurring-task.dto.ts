import { IsString, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';
import { Matches } from 'class-validator';

export class CreateRecurringTaskDto {
  @IsString()
  @Matches(/^(\*|([0-9]|[1-5][0-9])|\*\/([0-9]|[1-5][0-9])) (\*|([0-9]|1[0-9]|2[0-3])|\*\/([0-9]|1[0-9]|2[0-3])) (\*|([1-9]|[12][0-9]|3[01])|\*\/([1-9]|[12][0-9]|3[01])) (\*|([1-9]|1[0-2])|\*\/([1-9]|1[0-2])) (\*|([0-6])|\*\/([0-6]))$/, {
    message: 'Invalid cron expression format',
  })
  cronExpression: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  maxOccurrences?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

