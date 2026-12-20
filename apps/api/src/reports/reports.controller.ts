import { InjectQueue } from '@nestjs/bullmq';
import { Controller, Get, NotFoundException, Param, Post, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Queue } from 'bullmq';
import { Response } from 'express';
import { AuthUser, CurrentUser, Roles } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { REPORTS_QUEUE } from './reports.processor';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    @InjectQueue(REPORTS_QUEUE) private readonly reportsQueue: Queue,
  ) {}

  @Get('cash-summary')
  getCashSummary() {
    return this.reportsService.getCashSummary();
  }

  @Get('operational')
  getOperational() {
    return this.reportsService.getOperationalReportData();
  }

  @Post('jobs')
  @Roles(Role.OWNER, Role.MANAGER, Role.ACCOUNTANT)
  async enqueueReport(@CurrentUser() user: AuthUser) {
    const job = await this.reportsQueue.add(
      'generate-operational-report',
      { requestedBy: user.email, format: 'JSON' },
      { attempts: 3, backoff: { type: 'exponential', delay: 500 } },
    );
    return { jobId: job.id, status: 'queued' };
  }

  @Get('jobs/:id')
  async getJobStatus(@Param('id') id: string) {
    const job = await this.reportsQueue.getJob(id);
    if (!job) throw new NotFoundException('Report job not found');
    const state = await job.getState();
    return {
      jobId: job.id,
      state,
      result: state === 'completed' ? job.returnvalue : null,
    };
  }

  @Get('export.csv')
  async exportCsv(@Res() res: Response) {
    const data = await this.reportsService.getOperationalReportData();
    const lines = [
      'Metric,Value',
      `Revenue,${data.revenue}`,
      `Purchases,${data.purchases}`,
      `ApprovedExpenses,${data.expenses}`,
      `NetCashFlow,${data.netCashFlow}`,
      `InventoryValuation,${data.inventoryValuation}`,
      `LowStockCount,${data.lowStockCount}`,
    ];
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="businessos-summary.csv"');
    res.send(lines.join('\n'));
  }
}
