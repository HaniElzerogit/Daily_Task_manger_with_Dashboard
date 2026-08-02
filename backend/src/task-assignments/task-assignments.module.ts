import { Module } from '@nestjs/common';
import { TaskAssignmentsService } from './task-assignments.service';
import { TaskAssignmentsController } from './task-assignments.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { TaskAssignment, TaskAssignmentSchema } from './schema/task-assignment.schema';
import { TasksModule } from '../tasks/tasks.module';

@Module({
   imports: [
    MongooseModule.forFeature([
      { name: TaskAssignment.name, schema: TaskAssignmentSchema }
    ]),
    TasksModule,
  ],
  controllers: [TaskAssignmentsController],
  providers: [TaskAssignmentsService],
})
export class TaskAssignmentsModule {}
