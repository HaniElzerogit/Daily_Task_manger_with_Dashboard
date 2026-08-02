import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { CreateNotificationDto } from "./dto/create-notification.dto";
import { UpdateNotificationDto } from "./dto/update-notification.dto";
import { AuthGuard } from "@nestjs/passport";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";

@Controller("notifications")
@UseGuards(AuthGuard("jwt"))
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  create(@Body() createNotificationDto: CreateNotificationDto) {
    return this.notificationsService.create(createNotificationDto);
  }

  // 🌟 Mapped to official Endpoint #24: Get filtered notifications by matching exact raw dynamic user identity
  @Get()
  getNotifications(@Req() req: any, @Query("is_read") isRead?: string) {
    // Structural resolution traversing standard lower-case properties mapped from dynamic Passport jwt strategy
    const userId =
      req.user?.id || req.user?._id || req.user?.userId || req.user?.sub;

    // Explicit debug logger to confirm identity mapping in the terminal window console
    console.log(
      "🎯 Live Notification Sync Triggered for Extraction User ID:",
      userId,
    );

    return this.notificationsService.getUserNotifications(
      String(userId),
      isRead,
    );
  }

  //  Mapped to official Endpoint #25: Mark single record as read
  @Put(":id/read")
  markAsRead(@Param("id") id: string) {
    return this.notificationsService.markAsRead(id);
  }

  //  Mapped to official Endpoint #26: Clear metrics for the active employee context
  @Put("read-all")
  markAllAsRead(@Req() req: any) {
    const userId =
      req.user?.id || req.user?._id || req.user?.userId || req.user?.sub;
    return this.notificationsService.markAllAsRead(userId);
  }

  @Get("system-all")
  @UseGuards(RolesGuard)
  @Roles("admin")
  findAllSystemNotifications() {
    return this.notificationsService.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.notificationsService.findOne(id);
  }

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() updateNotificationDto: UpdateNotificationDto,
  ) {
    return this.notificationsService.update(id, updateNotificationDto);
  }

  // Mapped to official Endpoint #27: Delete notification entry
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string) {
    return this.notificationsService.remove(id);
  }
}
