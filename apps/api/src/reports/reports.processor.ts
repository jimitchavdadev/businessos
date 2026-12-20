import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { ReportsService } from './reports.service';

export const REPORTS_QUEUE = 'operational-reports';

@Processor(REPORTS_QUEUE)
export class ReportsProcessor extends WorkerHost {
  private readonly logger = new Logger(ReportsProcessor.name);

  constructor(private readonly reportsService: ReportsService) {
    super();
  }

  async process(job: Job<{ requestedBy: string; format: string }>): Promise<unknown> {
    this.logger.log(`Generating operational report job ${job.id} for ${job.data.requestedBy}`);
    const report = await this.reportsService.getOperationalReportData();
    return {
      jobId: job.id,
      requestedBy: job.data.requestedBy,
      format: job.data.format,
      completedAt: new Date().toISOString(),
      report,
    };
  }
}
