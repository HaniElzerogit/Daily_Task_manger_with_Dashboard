import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsNotEmpty,
} from "class-validator";
import { NotificationType } from "../schema/notification.schema";

export class CreateNotificationDto {
  @IsString()
  @IsNotEmpty()
  user_id?: string;

  @IsString()
  @IsOptional()
  task_id?: string;

  @IsEnum(NotificationType, {
    message: "The notification type must match the values defined in the schema",
  })
  @IsNotEmpty()
  type?: NotificationType;

  @IsString()
  @IsNotEmpty()
  message?: string;
}
