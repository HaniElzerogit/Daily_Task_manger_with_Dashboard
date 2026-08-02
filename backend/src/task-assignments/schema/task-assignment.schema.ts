
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: { createdAt: true, updatedAt: false } }) 
export class TaskAssignment extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Task', required: true })
  task_id?: Types.ObjectId; 

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  employee_id?: Types.ObjectId; 

  @Prop({ type: Date, required: true, default: Date.now })
  started_at?: Date; 

  @Prop({ type: Date, default: null })
  finished_at?: Date; 

  @Prop({ type: Number, default: null })
  time_spent_minutes?: number; 

  @Prop({ required: true, enum: ['assigned', 'in_progress', 'completed'], default: 'in_progress' })
  status?: string; 
}

export const TaskAssignmentSchema = SchemaFactory.createForClass(TaskAssignment);
