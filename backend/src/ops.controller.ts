import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OpsService } from './ops.service';
import { PrismaService } from './prisma.module';

@ApiTags('BusinessOS')
@Controller('api')
export class OpsController {
  constructor(
    private readonly ops: OpsService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('health')
  async health() {
    const items = await this.prisma.inventoryItem.count();
    return { status: 'ok', service: 'businessos-api', items };
  }

  @Get('ops/overview')
  overview() {
    return this.ops.getOverview();
  }

  @Post('ops/orders')
  createOrder(@Body() body: { orderType: 'SALES' | 'PURCHASE'; itemId: number; partnerId: number; quantity: number }) {
    return this.ops.createOrder(body);
  }

  @Post('ops/expenses')
  createExpense(@Body() body: { category: string; description: string; amount: number }) {
    return this.ops.createExpense(body);
  }
}
