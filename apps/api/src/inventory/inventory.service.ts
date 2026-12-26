import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { StockMovementType } from '@prisma/client';
import { AuditService } from '../common/audit.service';
import { PrismaService } from '../common/prisma.service';
import { AdjustStockDto, CreateItemDto } from './inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async findAll(lowStockOnly = false, search?: string) {
    const items = await this.prisma.item.findMany({
      where: {
        active: true,
        ...(search
          ? {
              OR: [
                { name: { contains: search.trim(), mode: 'insensitive' } },
                { sku: { contains: search.trim(), mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { name: 'asc' },
    });
    return lowStockOnly ? items.filter((i) => i.stockQty <= i.reorderPoint) : items;
  }

  async create(actorId: string, dto: CreateItemDto) {
    const sku = dto.sku.trim().toUpperCase();
    const exists = await this.prisma.item.findUnique({ where: { sku } });
    if (exists) throw new ConflictException('SKU already exists');

    const initialQty = dto.stockQty ?? 0;
    const item = await this.prisma.$transaction(async (tx) => {
      const created = await tx.item.create({
        data: {
          sku,
          name: dto.name.trim(),
          category: dto.category.trim(),
          unit: dto.unit?.trim() || 'unit',
          unitCost: dto.unitCost,
          salePrice: dto.salePrice,
          stockQty: initialQty,
          reorderPoint: dto.reorderPoint ?? 10,
        },
      });
      if (initialQty > 0) {
        await tx.stockMovement.create({
          data: {
            itemId: created.id,
            type: StockMovementType.ADJUSTMENT,
            quantity: initialQty,
            notes: 'Opening stock',
          },
        });
      }
      return created;
    });
    await this.audit.log({
      actorId,
      action: 'ITEM_CREATED',
      entityType: 'Item',
      entityId: item.id,
      metadata: { sku: item.sku, stockQty: item.stockQty },
    });
    return item;
  }

  async adjustStock(actorId: string, id: string, dto: AdjustStockDto) {
    if (dto.quantityDelta === 0) throw new BadRequestException('Quantity delta must be non-zero');
    const updated = await this.prisma.$transaction(async (tx) => {
      if (dto.quantityDelta < 0) {
        const dec = await tx.item.updateMany({
          where: { id, stockQty: { gte: -dto.quantityDelta } },
          data: { stockQty: { increment: dto.quantityDelta } },
        });
        if (dec.count === 0) {
          const item = await tx.item.findUnique({ where: { id } });
          if (!item) throw new NotFoundException('Inventory item not found');
          throw new BadRequestException('Stock quantity cannot become negative');
        }
      } else {
        const item = await tx.item.findUnique({ where: { id } });
        if (!item) throw new NotFoundException('Inventory item not found');
        await tx.item.update({
          where: { id },
          data: { stockQty: { increment: dto.quantityDelta } },
        });
      }
      const saved = await tx.item.findUniqueOrThrow({ where: { id } });
      await tx.stockMovement.create({
        data: {
          itemId: id,
          type: StockMovementType.ADJUSTMENT,
          quantity: dto.quantityDelta,
          notes: dto.notes?.trim() || 'Manual stock adjustment',
        },
      });
      return saved;
    });
    await this.audit.log({
      actorId,
      action: 'STOCK_ADJUSTED',
      entityType: 'Item',
      entityId: id,
      metadata: { delta: dto.quantityDelta, stockQty: updated.stockQty },
    });
    return updated;
  }

  movements(itemId?: string) {
    return this.prisma.stockMovement.findMany({
      where: itemId ? { itemId } : {},
      include: { item: { select: { sku: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
