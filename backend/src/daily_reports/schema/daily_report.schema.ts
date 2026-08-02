import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DailyReportDocument = HydratedDocument<DailyReport>;

@Schema({ timestamps: true })
export class DailyReport {
  @Prop({ unique: true })
  id!: number;

  @Prop({ type: Number })
  employee_id!: number;

  @Prop()
  report_date!: Date;

  @Prop({ type: Number, default: 0 })
  tasks_completed!: number;

  @Prop({ type: Number, default: 0 })
  total_time_spent_minutes!: number;

  @Prop()
  generated_at!: Date;
}

export const DailyReportSchema = SchemaFactory.createForClass(DailyReport);
