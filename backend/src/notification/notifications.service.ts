import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { CreateNotificationDto } from "./dto/create-notification.dto";
import { UpdateNotificationDto } from "./dto/update-notification.dto";
import {
  Notification,
  NotificationDocument,
} from "./schema/notification.schema";

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
  ) {}

  async create(
    createNotificationDto: CreateNotificationDto,
  ): Promise<NotificationDocument> {
    const newNotification = new this.notificationModel(createNotificationDto);
    return newNotification.save();
  }

  async findAll(): Promise<NotificationDocument[]> {
    return this.notificationModel.find().sort({ created_at: -1 }).exec();
  }

  async findByUserId(userId: any): Promise<NotificationDocument[]> {
    return this.notificationModel
      .find({ user_id: String(userId) })
      .sort({ created_at: -1 })
      .exec();
  }

  async findOne(id: string): Promise<NotificationDocument> {
    const notification = await this.notificationModel.findById(id).exec();
    if (!notification) {
      throw new NotFoundException(`Notification with id ${id} not found`);
    }
    return notification;
  }

  async markAsRead(id: string): Promise<NotificationDocument> {
    const updatedNotification = await this.notificationModel
      .findByIdAndUpdate(id, { is_read: true }, { new: true })
      .exec();

    if (!updatedNotification) {
      throw new NotFoundException(`Notification with id ${id} not found`);
    }
    return updatedNotification;
  }

  async update(
    id: string,
    updateNotificationDto: UpdateNotificationDto,
  ): Promise<NotificationDocument> {
    const updatedNotification = await this.notificationModel
      .findByIdAndUpdate(id, updateNotificationDto, { new: true })
      .exec();

    if (!updatedNotification) {
      throw new NotFoundException(`Notification with id ${id} not found`);
    }
    return updatedNotification;
  }

  async remove(id: string): Promise<NotificationDocument> {
    const deletedNotification = await this.notificationModel
      .findByIdAndDelete(id)
      .exec();

    if (!deletedNotification) {
      throw new NotFoundException(`Notification with id ${id} not found`);
    }
    return deletedNotification;
  }

  //  Secure query resolution parsing input identifiers to strictly pull records from dynamic endpoints
  async getUserNotifications(
    userId: string,
    isRead?: string,
  ): Promise<{ data: NotificationDocument[]; unread_count: number }> {
    // Parse dynamic inputs to verify compatibility with existing schema records
    const searchIdStr = String(userId);
    let searchIdObject;
    try {
      searchIdObject = new Types.ObjectId(userId);
    } catch (e) {
      searchIdObject = userId;
    }

    // Build compound query metrics mapping against flexible target identifiers
    const query: any = {
      $or: [
        { user_id: searchIdStr },
        { user_id: searchIdObject },
        { userId: searchIdStr },
        { userId: searchIdObject },
      ],
    };

    if (isRead !== undefined) {
      query.is_read = isRead === "true";
    }

    // Execute sorted collection read operation
    const data = await this.notificationModel
      .find(query)
      .sort({ created_at: -1 })
      .exec();

    // Dynamically query accurate totals for unread badge metrics
    const unread_count = await this.notificationModel
      .countDocuments({
        ...query,
        is_read: false,
      })
      .exec();

    return {
      data,
      unread_count,
    };
  }

  //  Mass updates matching official Endpoint #26 config parameters safely without type blocking
  async markAllAsRead(
    userId: any,
  ): Promise<{ message: string; marked_count: number }> {
    const searchIdStr = String(userId);

    const result = await this.notificationModel
      .updateMany(
        {
          is_read: false,
          $or: [{ user_id: searchIdStr }, { userId: searchIdStr }],
        },
        { is_read: true },
      )
      .exec();

    return {
      message: "All notifications marked as read",
      marked_count: result.modifiedCount,
    };
  }
}
