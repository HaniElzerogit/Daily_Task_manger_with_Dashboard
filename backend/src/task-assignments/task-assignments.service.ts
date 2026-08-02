import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TaskAssignment } from './schema/task-assignment.schema';
import { Task } from '../tasks/schema/task.schema';

@Injectable()
export class TaskAssignmentsService {
  constructor(
    // 1. Inject TaskAssignment model for handling assignment history
    @InjectModel(TaskAssignment.name)
    private readonly taskAssignmentModel: Model<TaskAssignment>,
    // 2. Inject Task model to verify and update task status
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
  ) {}

  // Take an assigned task (Employee action)
  async take(taskId: string, employeeId: string): Promise<TaskAssignment> {
    // A. Check if the task exists in the database
    const task = await this.taskModel.findById(taskId).exec();
    if (!task) {
      throw new NotFoundException("The requested task does not exist");
    }

    // B. Ownership Protection: Ensure this specific employee is the one chosen by the admin
    if (task.assigned_to?.toString() !== employeeId) {
      throw new BadRequestException(
        "You cannot take this task. It is assigned to another employee",
      );
    }

    // C. State Protection: Ensure the task is still in 'assigned' state and not already running or finished
    if (task.status !== "assigned") {
      throw new BadRequestException(
        "This task cannot be started because it is not in the assigned status",
      );
    }

    // D. Multi-tasking Protection: Ensure the employee does not have any other task currently in progress
    const hasActiveTask = await this.taskAssignmentModel
      .findOne({
        employee_id: new Types.ObjectId(employeeId),
        status: "in_progress",
      })
      .exec();

    if (hasActiveTask) {
      throw new BadRequestException(
        "You already have a task in progress. Finish it first!",
      );
    }

    // E. Business Logic: Update the original task status to 'in_progress'
    task.status = "in_progress";
    await task.save();

    // F. Create a new audit log record with the current start time (stored in UTC automatically)
    const newAssignment = new this.taskAssignmentModel({
      task_id: new Types.ObjectId(taskId),
      employee_id: new Types.ObjectId(employeeId),
      status: "in_progress",
      started_at: new Date(),
    });

    return await newAssignment.save();
  }

  // Finish a task and calculate duration (Employee action)
  async finish(taskId: string, employeeId: string) {

    const task = await this.taskModel.findById(taskId);
    if (!task) {
      throw new NotFoundException("Task does not exist ");
    }

if (!task.assigned_to || task.assigned_to.toString() !== employeeId) {
  throw new BadRequestException(
    "You do not have permission to finish this task, or it is already completed",
  );
}

    task.status = "completed";
    return await task.save();
  }
}
