import { Injectable } from '@nestjs/common';
import { ExpenseStatus, PurchaseOrderStatus, SalesOrderStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCashSummary() {
    const [salesAgg, poAgg, expAgg, items, recentAudit] = await Promise.all([
      this.prisma.salesOrder.aggregate({
        where: { status: { in: [SalesOrderStatus.CONFIRMED, SalesOrderStatus.FULFILLED] } },
        _sum: { totalAmount: true },
        _count: { id: true },
      }),
      this.prisma.purchaseOrder.aggregate({
        where: { status: { in: [PurchaseOrderStatus.ORDERED, PurchaseOrderStatus.RECEIVED] } },
        _sum: { totalAmount: true },
        _count: { id: true },
      }),
      this.prisma.expense.aggregate({
        where: { status: ExpenseStatus.APPROVED },
        _sum: { amount: true },
        _count: { id: true },
      }),
      this.prisma.item.findMany({ where: { active: true } }),
      this.prisma.auditLog.findMany({
        include: { actor: { select: { name: true, role: true } } },
        orderBy: { createdAt: 'desc' },
        take: 15,
      }),
    ]);

    const revenue = Number(salesAgg._sum.totalAmount ?? 0);
    const purchases = Number(poAgg._sum.totalAmount ?? 0);
    const expenses = Number(expAgg._sum.amount ?? 0);
    const netCashFlow = Number((revenue - purchases - expenses).toFixed(2));
    const inventoryValuation = Number(
      items.reduce((acc, i) => acc + i.stockQty * Number(i.unitCost), 0).toFixed(2),
    );
    const lowStockItems = items.filter((i) => i.stockQty <= i.reorderPoint);

    return {
      revenue,
      purchases,
      expenses,
      netCashFlow,
      inventoryValuation,
      salesOrderCount: salesAgg._count.id,
      purchaseOrderCount: poAgg._count.id,
      approvedExpenseCount: expAgg._count.id,
      lowStockCount: lowStockItems.length,
      lowStockItems: lowStockItems.map((i) => ({
        id: i.id,
        sku: i.sku,
        name: i.name,
        stockQty: i.stockQty,
        reorderPoint: i.reorderPoint,
      })),
      recentAudit,
      generatedAt: new Date().toISOString(),
    };
  }

  async getOperationalReportData() {
    const [summary, expensesByCategory, topItems] = await Promise.all([
      this.getCashSummary(),
      this.prisma.expense.groupBy({
        by: ['category'],
        where: { status: ExpenseStatus.APPROVED },
        _sum: { amount: true },
      }),
      this.prisma.item.findMany({
        where: { active: true },
        orderBy: { stockQty: 'asc' },
        take: 10,
      }),
    ]);

    return {
      ...summary,
      expensesByCategory: expensesByCategory.map((row) => ({
        category: row.category,
        total: Number(row._sum.amount ?? 0),
      })),
      inventorySnapshot: topItems.map((i) => ({
        sku: i.sku,
        name: i.name,
        stockQty: i.stockQty,
        reorderPoint: i.reorderPoint,
        valuation: Number((i.stockQty * Number(i.unitCost)).toFixed(2)),
      })),
    };
  }
}
