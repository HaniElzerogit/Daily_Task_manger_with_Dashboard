import { NotFoundException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { NotificationsService } from "./notifications.service";
import { Notification, NotificationType } from "./schema/notification.schema";

describe("NotificationsService", () => {
  let service: NotificationsService;
  let notificationModel: any;

  beforeEach(async () => {
    notificationModel = jest.fn().mockImplementation(() => ({
      save: jest.fn(),
    }));
    notificationModel.find = jest.fn();
    notificationModel.findById = jest.fn();
    notificationModel.findByIdAndUpdate = jest.fn();
    notificationModel.findByIdAndDelete = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: getModelToken(Notification.name),
          useValue: notificationModel,
        },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
  });

  it("should create a notification", async () => {
    const dto = {
      user_id: 1,
      type: NotificationType.TASK_ASSIGNED,
      message: "Task assigned",
    };
    const savedNotification = { ...dto, _id: "1" };
    const save = jest.fn().mockResolvedValue(savedNotification);
    notificationModel.mockImplementation(() => ({ save }));

    await expect(service.create(dto as any)).resolves.toEqual(
      savedNotification,
    );
    expect(save).toHaveBeenCalled();
  });

  it("should find a notification by id", async () => {
    const notification = { _id: "1", message: "Hello" };
    notificationModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(notification),
    });

    await expect(service.findOne("1")).resolves.toEqual(notification);
    expect(notificationModel.findById).toHaveBeenCalledWith("1");
  });

  it("should throw when a notification is missing", async () => {
    notificationModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.findOne("999")).rejects.toThrow(NotFoundException);
  });
});
