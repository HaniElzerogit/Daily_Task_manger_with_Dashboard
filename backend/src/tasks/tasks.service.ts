import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Task } from "./schema/task.schema";
import { Model, Types } from "mongoose";
import { CreateTaskDto } from "./dto/create-task.dto";

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
  ) {}

  async create(createTaskDto: any, adminId: string) {
    try {
      const assignedToId =
        createTaskDto.assigned_to || createTaskDto.assignedTo;

      // Strict layout: validation check ensuring employee assignment is provided
      if (!assignedToId) {
        throw new Error("Employee assignment (assigned_to) is 100% mandatory.");
      }

      // Build the safe normalized task context properties mapped from frontend payload
      const newTask = new this.taskModel({
        title: createTaskDto.title,
        description: createTaskDto.description,
        priority: createTaskDto.priority || "medium",
        status: createTaskDto.status || "assigned", // Mandatory initial assigned status restriction
        category: createTaskDto.category || "General",
        estimated_minutes: Number(
          createTaskDto.estimated_minutes ||
            createTaskDto.estimatedMinutes ||
            60,
        ),
        due_date:
          createTaskDto.due_date || createTaskDto.dueDate
            ? new Date(createTaskDto.due_date || createTaskDto.dueDate)
            : null,
        assigned_to: new Types.ObjectId(assignedToId),
        created_by: new Types.ObjectId(adminId),
        logs: [],
      });

      const savedTask = await newTask.save();

      // Automatically inject a clean notification document tracking string identities safely
      try {
        const upperPriority = savedTask.priority
          ? savedTask.priority.toUpperCase()
          : "MEDIUM";
        const targetEmployeeStr = String(savedTask.assigned_to);

        await this.taskModel.db.collection("notifications").insertOne({
          type: "task_assigned",
          message: `New task assigned: '${savedTask.title}' (${upperPriority} Priority)`,
          task_id: String(savedTask._id),
          user_id: targetEmployeeStr, // Cast to explicit String to bypass interface mismatches in front-end
          is_read: false,
          created_at: new Date(),
        });

        console.log(
          "Automated synchronization log injected successfully inside database context.",
        );
      } catch (notifErr) {
        console.error(
          "Failed to map notification schema stream logic:",
          notifErr,
        );
      }

      return savedTask;
    } catch (error) {
      console.error(
        "Critical error occurred while saving the task entity:",
        error,
      );
      throw error;
    }
  }

  //  Guasded extraction mapping populate structures to eliminate frontend white screen locks
  async findAll(): Promise<Task[]> {
    return await this.taskModel
      .find()
      .populate("assigned_to", "full_name name email role") // Injects real user properties dynamically 💡
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.taskModel
      .findById(id)
      .populate("assigned_to", "full_name name email role")
      .exec();

    if (!task) {
      throw new NotFoundException(`Task with id : ${id} does not exist`);
    }
    return task;
  }

  async findMyTasks(employeeId: string, status?: string): Promise<Task[]> {
    const queryFilter: any = { assigned_to: new Types.ObjectId(employeeId) };

    if (status) {
      if (status === "in-progress") {
        queryFilter.status = { $in: ["in-progress", "in_progress"] };
      } else {
        queryFilter.status = status;
      }
    }

    return await this.taskModel
      .find(queryFilter)
      .populate("assigned_to", "full_name name email role")
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(
    id: string,
    updateTaskDto: Partial<CreateTaskDto>,
  ): Promise<Task> {
    const existingTask = await this.taskModel
      .findByIdAndUpdate(id, updateTaskDto, { new: true })
      .populate("assigned_to", "full_name name email role")
      .exec();

    if (!existingTask) {
      throw new NotFoundException(
        `task with id : ${id} does not exist to update`,
      );
    }
    return existingTask;
  }

  async remove(id: string): Promise<void> {
    const result = await this.taskModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(
        `task with id : ${id} does not exist to delete`,
      );
    }
  }
}
