import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from './prisma.module';

export function computeCashSummary(
  orders: Array<{ orderType: string; totalAmount: number }>,
  expenses: Array<{ amount: number }>,
) {
  const salesTotal = orders
    .filter((o) => o.orderType === 'SALES')
    .reduce((acc, o) => acc + o.totalAmount, 0);
  const purchaseTotal = orders
    .filter((o) => o.orderType === 'PURCHASE')
    .reduce((acc, o) => acc + o.totalAmount, 0);
  const expenseTotal = expenses.reduce((acc, e) => acc + e.amount, 0);
  return {
    salesTotal: Math.round(salesTotal * 100) / 100,
    purchaseTotal: Math.round(purchaseTotal * 100) / 100,
    expenseTotal: Math.round(expenseTotal * 100) / 100,
    netCashPosition: Math.round((salesTotal - purchaseTotal - expenseTotal) * 100) / 100,
  };
}

@Injectable()
export class OpsService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('business-reports') private readonly reportQueue: Queue,
  ) {}

  async getOverview() {
    const [items, partners, orders, expenses, staff] = await Promise.all([
      this.prisma.inventoryItem.findMany({ orderBy: { id: 'asc' } }),
      this.prisma.partner.findMany({ orderBy: { id: 'asc' } }),
      this.prisma.order.findMany({ include: { item: true, partner: true }, orderBy: { id: 'desc' }, take: 25 }),
      this.prisma.expense.findMany({ orderBy: { id: 'desc' }, take: 25 }),
      this.prisma.staffMember.findMany({ orderBy: { id: 'asc' } }),
    ]);

    const cash = computeCashSummary(orders, expenses);
    return { cash, items, partners, orders, expenses, staff };
  }

  async createOrder(dto: { orderType: 'SALES' | 'PURCHASE'; itemId: number; partnerId: number; quantity: number }) {
    if (dto.quantity <= 0) throw new BadRequestException('quantity must be positive');
    const item = await this.prisma.inventoryItem.findUnique({ where: { id: dto.itemId } });
    if (!item) throw new BadRequestException('item not found');
    if (dto.orderType === 'SALES' && item.stockQty < dto.quantity) {
      throw new BadRequestException('insufficient stock for sales order');
    }

    const delta = dto.orderType === 'SALES' ? -dto.quantity : dto.quantity;
    const totalAmount = Math.round(dto.quantity * item.unitPrice * 100) / 100;

    const [order] = await this.prisma.$transaction([
      this.prisma.order.create({
        data: {
          orderType: dto.orderType,
          quantity: dto.quantity,
          totalAmount,
          itemId: dto.itemId,
          partnerId: dto.partnerId,
        },
      }),
      this.prisma.inventoryItem.update({
        where: { id: dto.itemId },
        data: { stockQty: item.stockQty + delta },
      }),
    ]);

    await this.reportQueue.add('order-posted', { orderId: order.id, orderType: dto.orderType });
    return order;
  }

  async createExpense(dto: { category: string; description: string; amount: number }) {
    if (dto.amount <= 0) throw new BadRequestException('amount must be positive');
    return this.prisma.expense.create({ data: dto });
  }
}
