import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DailyReport, DailyReportDocument } from './schema/daily_report.schema';
import moment from 'moment-timezone';

@Injectable()
export class DailyReportsService {
  constructor(
    @InjectModel(DailyReport.name) private model: Model<DailyReportDocument>,
  ) {}

  // ─── 21. Daily Report ───
  async getEmployeeDaily(employeeId: number, dateString?: string) {
    const tz = 'Asia/Riyadh';
    const date = dateString
      ? moment.tz(dateString, 'YYYY-MM-DD', tz)
      : moment.tz(tz);

    const reportDate = date.clone().startOf('day').toDate();

    const report = await this.model
      .findOne({
        employee_id: employeeId,
        report_date: reportDate,
      })
      .lean()
      .exec();

    if (!report) {
      return {
        employee_id: employeeId,
        report_date: date.format('YYYY-MM-DD'),
        tasks_completed: 0,
        total_time_spent_minutes: 0,
        total_time_spent_hours: '0h 0m',
        generated_at: null,
      };
    }

    return {
      employee_id: report.employee_id,
      report_date: moment(report.report_date).format('YYYY-MM-DD'),
      tasks_completed: report.tasks_completed,
      total_time_spent_minutes: report.total_time_spent_minutes,
      total_time_spent_hours: this.fmtHours(report.total_time_spent_minutes),
      generated_at: report.generated_at,
    };
  }

  // ─── 22. Weekly Report ───
  async getEmployeeWeekly(employeeId: number, weekStartString?: string) {
    const tz = 'Asia/Riyadh';
    const weekStart = weekStartString
      ? moment.tz(weekStartString, 'YYYY-MM-DD', tz).startOf('week')
      : moment.tz(tz).startOf('week');
    const weekEnd = weekStart.clone().endOf('week');

    const reports = await this.model
      .find({
        employee_id: employeeId,
        report_date: {
          $gte: weekStart.clone().startOf('day').toDate(),
          $lte: weekEnd.clone().endOf('day').toDate(),
        },
      })
      .lean()
      .exec();

    const dailyMap = new Map<
      string,
      { date: string; tasks_completed: number; total_time_minutes: number }
    >();
    for (let i = 0; i < 7; i++) {
      const d = weekStart.clone().add(i, 'days').format('YYYY-MM-DD');
      dailyMap.set(d, { date: d, tasks_completed: 0, total_time_minutes: 0 });
    }

    reports.forEach((r) => {
      const d = moment(r.report_date).format('YYYY-MM-DD');
      if (dailyMap.has(d)) {
        const day = dailyMap.get(d)!;
        day.tasks_completed = r.tasks_completed;
        day.total_time_minutes = r.total_time_spent_minutes;
      }
    });

    const daily = Array.from(dailyMap.values());
    const totalTasks = daily.reduce((s, d) => s + d.tasks_completed, 0);
    const totalMins = daily.reduce((s, d) => s + d.total_time_minutes, 0);

    return {
      employee_id: employeeId,
      week_start: weekStart.format('YYYY-MM-DD'),
      week_end: weekEnd.format('YYYY-MM-DD'),
      daily_summary: daily,
      week_total: {
        tasks_completed: totalTasks,
        total_time_minutes: totalMins,
        total_time_hours: this.fmtHours(totalMins),
      },
    };
  }

  // ─── 23. Team Overview ───
  async getTeamOverview(dateString?: string) {
    const date = dateString
      ? moment.tz(dateString, 'YYYY-MM-DD', 'UTC')
      : moment.utc();

    const reportDate = date.clone().startOf('day').toDate();

    const reports = await this.model
      .find({
        report_date: reportDate,
      })
      .lean()
      .exec();

    const teamSummary = reports.map((r) => ({
      employee_id: r.employee_id,
      tasks_completed: r.tasks_completed,
      total_time_minutes: r.total_time_spent_minutes,
      status: r.tasks_completed > 0 ? 'active' : 'idle',
    }));

    return {
      report_date: date.format('YYYY-MM-DD'),
      team_summary: teamSummary,
      team_totals: {
        total_employees: teamSummary.length,
        active_employees: teamSummary.filter((e) => e.status === 'active')
          .length,
        total_tasks_completed: teamSummary.reduce(
          (s, e) => s + e.tasks_completed,
          0,
        ),
        total_time_minutes: teamSummary.reduce(
          (s, e) => s + e.total_time_minutes,
          0,
        ),
      },
    };
  }

  private fmtHours(mins: number): string {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  }
}
  