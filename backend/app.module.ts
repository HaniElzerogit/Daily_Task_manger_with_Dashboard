import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from "@nestjs/mongoose";
import { NotificationsModule } from "./src/notification/notifications.module";
import { AuthModule } from "./src/auth/auth.module";
import { DailyReportsModule } from "./src/daily_reports/daily_reports.module";
import { UsersModule } from "./src/users/users.module";
import { TaskAssignmentsModule } from "./src/task-assignments/task-assignments.module";
import { TasksModule } from "./src/tasks/tasks.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI') || 'mongodb://localhost:27017/task_db',
      }),
      inject: [ConfigService],
    }),
    NotificationsModule,
    AuthModule,
    DailyReportsModule,
    UsersModule,
    TasksModule,
    TaskAssignmentsModule,
  ],
})
export class AppModule {}
