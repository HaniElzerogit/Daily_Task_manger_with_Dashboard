import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { DailyReportsController } from './daily_reports.controller';
import { DailyReportsService } from './daily_reports.service';
import { DailyReport } from './schema/daily_report.schema';

describe('DailyReportsController', () => {
  let controller: DailyReportsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DailyReportsController],
      providers: [
        DailyReportsService,
        {
          provide: getModelToken(DailyReport.name),
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<DailyReportsController>(DailyReportsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
