import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type NotificationDocument = Notification & Document;

export enum NotificationType {
  TASK_ASSIGNED = "task_assigned",
  TASK_COMPLETED = "task_completed",
  DEADLINE_ALERT = "deadline_alert",
}

@Schema({ timestamps: { createdAt: "created_at", updatedAt: false }, versionKey: false })
export class Notification {
  @Prop({ required: true, type: String })
  user_id?: string;

  @Prop({ type: String, default: null })
  task_id?:string;

  @Prop({ required: true, type: String, enum: Object.values(NotificationType) })
  type?: NotificationType;

  @Prop({ required: true, type: String })
  message?: string;

  @Prop({ default: false, type: Boolean })
  is_read?: boolean;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
