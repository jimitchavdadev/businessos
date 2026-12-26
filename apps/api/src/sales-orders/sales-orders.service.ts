import { randomUUID } from 'crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PartyType, SalesOrderStatus, StockMovementType } from '@prisma/client';
import { AuditService } from '../common/audit.service';
import { PrismaService } from '../common/prisma.service';
import { CreateSalesOrderDto } from './sales-orders.dto';

@Injectable()
export class SalesOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  findAll(status?: SalesOrderStatus) {
    return this.prisma.salesOrder.findMany({
      where: status ? { status } : {},
      include: {
        customer: { select: { id: true, name: true } },
        lines: { include: { item: { select: { sku: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(actorId: string, dto: CreateSalesOrderDto) {
    const customer = await this.prisma.party.findUnique({ where: { id: dto.customerId } });
    if (!customer || customer.type !== PartyType.CUSTOMER) {
      throw new BadRequestException('Valid customer record is required');
    }
    const itemIds = dto.lines.map((l) => l.itemId);
    const items = await this.prisma.item.findMany({ where: { id: { in: itemIds }, active: true } });
    const itemMap = new Map(items.map((i) => [i.id, i]));

    let subtotal = 0;
    const lineCreates = dto.lines.map((line) => {
      const item = itemMap.get(line.itemId);
      if (!item) throw new BadRequestException(`Item ${line.itemId} not found`);
      const unitPrice = Number(item.salePrice);
      const lineTotal = Number((unitPrice * line.quantity).toFixed(2));
      subtotal += lineTotal;
      return { itemId: line.itemId, quantity: line.quantity, unitPrice, lineTotal };
    });

    const taxRate = dto.taxRate ?? 0.08;
    const totalAmount = Number((subtotal * (1 + taxRate)).toFixed(2));
    const orderNumber = `SO-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;

    const order = await this.prisma.salesOrder.create({
      data: {
        orderNumber,
        customerId: dto.customerId,
        createdById: actorId,
        status: SalesOrderStatus.CONFIRMED,
        taxRate,
        totalAmount,
        notes: dto.notes?.trim() || null,
        lines: { create: lineCreates },
      },
      include: { customer: true, lines: { include: { item: true } } },
    });
    await this.audit.log({
      actorId,
      action: 'SALES_ORDER_CREATED',
      entityType: 'SalesOrder',
      entityId: order.id,
      metadata: { orderNumber: order.orderNumber, totalAmount },
    });
    return order;
  }

  async fulfill(actorId: string, id: string) {
    const fulfilled = await this.prisma.$transaction(async (tx) => {
      const order = await tx.salesOrder.findUnique({ where: { id }, include: { lines: true } });
      if (!order) throw new NotFoundException('Sales order not found');
      if (order.status === SalesOrderStatus.FULFILLED) throw new BadRequestException('Already fulfilled');
      if (order.status === SalesOrderStatus.CANCELLED) throw new BadRequestException('Cannot fulfill cancelled order');

      for (const line of order.lines) {
        const updated = await tx.item.updateMany({
          where: { id: line.itemId, stockQty: { gte: line.quantity } },
          data: { stockQty: { decrement: line.quantity } },
        });
        if (updated.count === 0) {
          const item = await tx.item.findUnique({ where: { id: line.itemId } });
          throw new BadRequestException(`Insufficient stock for item ${item?.sku ?? line.itemId}`);
        }
        await tx.stockMovement.create({
          data: {
            itemId: line.itemId,
            type: StockMovementType.SALES_ISSUE,
            quantity: -line.quantity,
            referenceId: order.id,
            notes: `Fulfilled ${order.orderNumber}`,
          },
        });
      }
      return tx.salesOrder.update({
        where: { id },
        data: { status: SalesOrderStatus.FULFILLED, fulfilledAt: new Date() },
        include: { customer: true, lines: { include: { item: true } } },
      });
    });
    await this.audit.log({
      actorId,
      action: 'SALES_ORDER_FULFILLED',
      entityType: 'SalesOrder',
      entityId: id,
    });
    return fulfilled;
  }

  async cancel(actorId: string, id: string) {
    const order = await this.prisma.salesOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Sales order not found');
    if (order.status === SalesOrderStatus.FULFILLED) {
      throw new BadRequestException('Fulfilled sales orders cannot be cancelled');
    }
    const updated = await this.prisma.salesOrder.update({
      where: { id },
      data: { status: SalesOrderStatus.CANCELLED },
    });
    await this.audit.log({
      actorId,
      action: 'SALES_ORDER_CANCELLED',
      entityType: 'SalesOrder',
      entityId: id,
    });
    return updated;
  }
}
