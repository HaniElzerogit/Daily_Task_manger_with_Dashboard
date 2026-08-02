import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

@Schema({
  timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  versionKey: false,
})
export class Task extends Document {
  @Prop({ required: true, trim: true })
  title?: string;

  @Prop({ trim: true, default: "" })
  description?: string;

  @Prop({
    required: true,
    enum: ["low", "medium", "high", "urgent"],
    default: "medium",
  })
  priority?: string;

  @Prop({
    required: true,
    enum: ["assigned", "in_progress", "completed"],
    default: "assigned",
  })
  status?: string;

  @Prop({ type: String, default: "General", trim: true })
  category?: string;

  @Prop({ type: Number, default: 60 })
  estimated_minutes?: number;

  @Prop({ type: Date, default: null })
  due_date?: Date;

  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  created_by?: Types.ObjectId;

  // 🌟 Strict constraint: Employee assignment remains 100% mandatory as per requirements
  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  assigned_to?: Types.ObjectId;

  @Prop({ type: Array, default: [] })
  logs?: any[];
}

export const TaskSchema = SchemaFactory.createForClass(Task);
