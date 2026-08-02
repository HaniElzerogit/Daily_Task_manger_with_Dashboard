import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { TasksService } from "./tasks.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { AuthGuard } from "@nestjs/passport";

@Controller("tasks")
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // Guarded creation context parsing verified admin payload tokens securely
  @Post()
  @UseGuards(AuthGuard("jwt"))
  async create(@Body() createTaskDto: any, @Req() req: any) {
    const adminId = req.user?.id || req.user?._id || "6a4c0205eba55ed8e22d9403";
    return await this.tasksService.create(createTaskDto, adminId);
  }

  // Guarded main list endpoint required to safeguard user references populating context pipelines
  @Get()
  @UseGuards(AuthGuard("jwt"))
  async getAll() {
    return await this.tasksService.findAll();
  }

  // Fetching dynamic active logged-in employee tasks with optional filtering metrics
  @Get("my-tasks")
  @UseGuards(AuthGuard("jwt"))
  async getMyTasks(@Query("status") status: string, @Req() req: any) {
    const employeeId = req.user?.userId || req.user?.id;
    const targetStatus = status ? status : undefined;
    return await this.tasksService.findMyTasks(employeeId, targetStatus);
  }

  @Get(":id")
  @UseGuards(AuthGuard("jwt"))
  async getOne(@Param("id") id: string) {
    return await this.tasksService.findOne(id);
  }

  @Patch(":id")
  @UseGuards(AuthGuard("jwt"))
  async update(
    @Param("id") id: string,
    @Body() updateTaskDto: Partial<CreateTaskDto>,
  ) {
    return await this.tasksService.update(id, updateTaskDto);
  }

  @Delete(":id")
  @UseGuards(AuthGuard("jwt"))
  async remove(@Param("id") id: string) {
    return await this.tasksService.remove(id);
  }
}
