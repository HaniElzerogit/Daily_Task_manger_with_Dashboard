import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { DailyReportsService } from './daily_reports.service';
import { DailyReport } from './schema/daily_report.schema';

describe('DailyReportsService', () => {
  let service: DailyReportsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DailyReportsService,
        {
          provide: getModelToken(DailyReport.name),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<DailyReportsService>(DailyReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
