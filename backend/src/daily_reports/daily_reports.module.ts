import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DailyReportsController } from './daily_reports.controller';
import { DailyReportsService } from './daily_reports.service';
import { DailyReport, DailyReportSchema } from './schema/daily_report.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DailyReport.name, schema: DailyReportSchema },
    ]),
  ],
  controllers: [DailyReportsController],
  providers: [DailyReportsService],
})
export class DailyReportsModule {}
