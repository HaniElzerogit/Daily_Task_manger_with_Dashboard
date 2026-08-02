import { NotificationType } from "../schema/notification.schema";
export declare class CreateNotificationDto {
    user_id: number;
    task_id?: number;
    type: NotificationType;
    message: string;
}
