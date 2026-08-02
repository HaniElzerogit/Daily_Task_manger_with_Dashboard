import { Controller, Post, Param, Req } from "@nestjs/common";
import { TaskAssignmentsService } from "./task-assignments.service";

@Controller("task-assignments") 

export class TaskAssignmentsController {
  constructor(
    private readonly taskAssignmentsService: TaskAssignmentsService,
  ) {}

  // 1. Endpoint for taking an available task: POST /tasks/:id/take
  @Post(":id/take/:employeeId")
  async takeTask(
    @Param("id") taskId: string,
    @Param("employeeId") employeeId: string,
  ) {
    return await this.taskAssignmentsService.take(taskId, employeeId);
  }

  // 2. Endpoint for completing a task: POST /tasks/:id/finish
  @Post(":id/finish/:employeeId")
  async finishTask(
    @Param("id") taskId: string,
    @Param("employeeId") employeeId: string,
  ) {
    return await this.taskAssignmentsService.finish(taskId, employeeId);
  }
}
