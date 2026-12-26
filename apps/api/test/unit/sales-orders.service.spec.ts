import { BadRequestException, NotFoundException } from '@nestjs/common';
import { SalesOrderStatus } from '@prisma/client';
import { SalesOrdersService } from '../../src/sales-orders/sales-orders.service';

describe('SalesOrdersService (unit)', () => {
  const mockAudit = { log: jest.fn().mockResolvedValue(undefined) };

  it('throws BadRequestException when customer is invalid', async () => {
    const prisma = {
      party: { findUnique: jest.fn().mockResolvedValue(null) },
    } as never;
    const svc = new SalesOrdersService(prisma, mockAudit as never);
    await expect(
      svc.create('u1', { customerId: 'bad', lines: [{ itemId: 'i1', quantity: 1 }] }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when fulfilling order with insufficient stock', async () => {
    const prisma = {
      $transaction: jest.fn(async (cb: (tx: unknown) => unknown) =>
        cb({
          salesOrder: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'so1',
              orderNumber: 'SO-1',
              status: SalesOrderStatus.CONFIRMED,
              lines: [{ itemId: 'i1', quantity: 10 }],
            }),
          },
          item: {
            updateMany: jest.fn().mockResolvedValue({ count: 0 }),
            findUnique: jest.fn().mockResolvedValue({ id: 'i1', sku: 'SKU-1', stockQty: 2 }),
          },
        }),
      ),
    } as never;
    const svc = new SalesOrdersService(prisma, mockAudit as never);
    await expect(svc.fulfill('u1', 'so1')).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when cancelling unknown order', async () => {
    const prisma = {
      salesOrder: { findUnique: jest.fn().mockResolvedValue(null) },
    } as never;
    const svc = new SalesOrdersService(prisma, mockAudit as never);
    await expect(svc.cancel('u1', 'missing')).rejects.toThrow(NotFoundException);
  });
});
