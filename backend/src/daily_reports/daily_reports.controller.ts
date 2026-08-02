import { Controller, Get, Param, Query } from '@nestjs/common';
import { DailyReportsService } from './daily_reports.service';

@Controller('reports')
export class DailyReportsController {
  constructor(private readonly reportsService: DailyReportsService) {}

  // 21. Daily Achievement Report for Employee
  @Get('employees/:id/daily')
  getEmployeeDaily(
    @Param('id') employeeId: string,
    @Query('date') date?: string,
  ) {
    return this.reportsService.getEmployeeDaily(+employeeId, date);
  }

  // 22. Weekly Report for Employee
  @Get('employees/:id/weekly')
  getEmployeeWeekly(
    @Param('id') employeeId: string,
    @Query('week_start') weekStart?: string,
  ) {
    return this.reportsService.getEmployeeWeekly(+employeeId, weekStart);
  }

  // 23. Team Overview Report
  @Get('team-overview')
  getTeamOverview(@Query('date') date?: string) {
    return this.reportsService.getTeamOverview(date);
  }
}
