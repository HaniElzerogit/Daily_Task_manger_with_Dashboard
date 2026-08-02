import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsMongoId,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDailyReportDto {
  @IsNumber()
  @IsOptional()
  reportId?: number;

  @IsMongoId()
  @IsNotEmpty()
  employee_id!: string;
  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  report_date!: Date;
  @IsNumber()
  @IsOptional()
  tasks_completed?: number;

  @IsNumber()
  @IsOptional()
  total_time_spent_minutes?: number;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  generated_at?: Date;
}
