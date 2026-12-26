import { randomUUID } from 'crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PartyType, PurchaseOrderStatus, StockMovementType } from '@prisma/client';
import { AuditService } from '../common/audit.service';
import { PrismaService } from '../common/prisma.service';
import { CreatePurchaseOrderDto } from './purchase-orders.dto';

@Injectable()
export class PurchaseOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  findAll(status?: PurchaseOrderStatus) {
    return this.prisma.purchaseOrder.findMany({
      where: status ? { status } : {},
      include: {
        vendor: { select: { id: true, name: true } },
        lines: { include: { item: { select: { sku: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(actorId: string, dto: CreatePurchaseOrderDto) {
    const vendor = await this.prisma.party.findUnique({ where: { id: dto.vendorId } });
    if (!vendor || vendor.type !== PartyType.VENDOR) {
      throw new BadRequestException('Valid vendor record is required');
    }
    const items = await this.prisma.item.findMany({
      where: { id: { in: dto.lines.map((l) => l.itemId) }, active: true },
    });
    const itemMap = new Map(items.map((i) => [i.id, i]));

    let totalAmount = 0;
    const lineCreates = dto.lines.map((line) => {
      const item = itemMap.get(line.itemId);
      if (!item) throw new BadRequestException(`Item ${line.itemId} not found`);
      const unitCost = Number(item.unitCost);
      const lineTotal = Number((unitCost * line.quantity).toFixed(2));
      totalAmount += lineTotal;
      return { itemId: line.itemId, quantity: line.quantity, unitCost, lineTotal };
    });

    const poNumber = `PO-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const po = await this.prisma.purchaseOrder.create({
      data: {
        poNumber,
        vendorId: dto.vendorId,
        createdById: actorId,
        status: PurchaseOrderStatus.ORDERED,
        totalAmount: Number(totalAmount.toFixed(2)),
        expectedAt: dto.expectedAt ? new Date(dto.expectedAt) : null,
        notes: dto.notes?.trim() || null,
        lines: { create: lineCreates },
      },
      include: { vendor: true, lines: { include: { item: true } } },
    });
    await this.audit.log({
      actorId,
      action: 'PURCHASE_ORDER_CREATED',
      entityType: 'PurchaseOrder',
      entityId: po.id,
      metadata: { poNumber: po.poNumber, totalAmount: po.totalAmount },
    });
    return po;
  }

  async receive(actorId: string, id: string) {
    const received = await this.prisma.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.findUnique({ where: { id }, include: { lines: true } });
      if (!po) throw new NotFoundException('Purchase order not found');
      if (po.status === PurchaseOrderStatus.RECEIVED) throw new BadRequestException('Already received');
      if (po.status === PurchaseOrderStatus.CANCELLED) throw new BadRequestException('Cancelled PO cannot be received');

      for (const line of po.lines) {
        await tx.item.update({
          where: { id: line.itemId },
          data: { stockQty: { increment: line.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            itemId: line.itemId,
            type: StockMovementType.PURCHASE_RECEIPT,
            quantity: line.quantity,
            referenceId: po.id,
            notes: `Received ${po.poNumber}`,
          },
        });
      }
      return tx.purchaseOrder.update({
        where: { id },
        data: { status: PurchaseOrderStatus.RECEIVED, receivedAt: new Date() },
        include: { vendor: true, lines: { include: { item: true } } },
      });
    });
    await this.audit.log({
      actorId,
      action: 'PURCHASE_ORDER_RECEIVED',
      entityType: 'PurchaseOrder',
      entityId: id,
    });
    return received;
  }
}
