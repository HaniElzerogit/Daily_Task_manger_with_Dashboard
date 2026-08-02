import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type UserDocument = User & Document;

@Schema({ timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, versionKey: false })
export class User {
  @Prop({ required: true, unique: true, type: String })
  email!: string;

  @Prop({ required: true, type: String })
  password!: string;

  @Prop({ required: true, type: String })
  full_name!: string;

  @Prop({ required: true, type: String, enum: ["admin", "employee"], default: "employee" })
  role!: string;

  @Prop({ type: String, default: "Asia/Riyadh" })
  timezone!: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
