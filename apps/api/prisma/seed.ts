import {
  ExpenseCategory,
  ExpenseStatus,
  PartyType,
  PrismaClient,
  PurchaseOrderStatus,
  Role,
  SalesOrderStatus,
  StockMovementType,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('Seed skipped: database already populated.');
    return;
  }

  const hash = await bcrypt.hash('Admin123!', 10);
  const owner = await prisma.user.create({
    data: { email: 'owner@businessos.local', name: 'Avery Patel', passwordHash: hash, role: Role.OWNER, department: 'Executive' },
  });
  const manager = await prisma.user.create({
    data: { email: 'manager@businessos.local', name: 'Elena Brooks', passwordHash: hash, role: Role.MANAGER, department: 'Operations' },
  });
  await prisma.user.create({
    data: { email: 'accountant@businessos.local', name: 'Marcus Reed', passwordHash: hash, role: Role.ACCOUNTANT, department: 'Finance' },
  });

  const cust1 = await prisma.party.create({
    data: { type: PartyType.CUSTOMER, name: 'Northwind Retail Co.', email: 'orders@northwind.example', phone: '555-0101', paymentTerms: 30 },
  });
  const cust2 = await prisma.party.create({
    data: { type: PartyType.CUSTOMER, name: 'Harbor Bistro Group', email: 'purchasing@harborbistro.example', phone: '555-0102', paymentTerms: 15 },
  });
  const vend1 = await prisma.party.create({
    data: { type: PartyType.VENDOR, name: 'Pacific Supply Wholesale', email: 'billing@pacificsupply.example', phone: '555-0201', paymentTerms: 30 },
  });
  const vend2 = await prisma.party.create({
    data: { type: PartyType.VENDOR, name: 'Apex Packaging Ltd.', email: 'ar@apexpack.example', phone: '555-0202', paymentTerms: 45 },
  });

  const skuA = await prisma.item.create({
    data: { sku: 'BOS-1001', name: 'Thermal Label Printer', category: 'Hardware', unit: 'unit', unitCost: 95, salePrice: 175, stockQty: 24, reorderPoint: 8 },
  });
  const skuB = await prisma.item.create({
    data: { sku: 'BOS-1002', name: 'Barcode Scanner Pro', category: 'Hardware', unit: 'unit', unitCost: 48, salePrice: 99, stockQty: 6, reorderPoint: 10 },
  });
  const skuC = await prisma.item.create({
    data: { sku: 'BOS-2001', name: 'Kraft Shipping Boxes (50pk)', category: 'Packaging', unit: 'pack', unitCost: 18, salePrice: 36, stockQty: 65, reorderPoint: 20 },
  });

  await prisma.stockMovement.createMany({
    data: [
      { itemId: skuA.id, type: StockMovementType.ADJUSTMENT, quantity: 24, notes: 'Opening warehouse balance' },
      { itemId: skuB.id, type: StockMovementType.ADJUSTMENT, quantity: 6, notes: 'Opening warehouse balance' },
      { itemId: skuC.id, type: StockMovementType.ADJUSTMENT, quantity: 65, notes: 'Opening warehouse balance' },
    ],
  });

  await prisma.salesOrder.create({
    data: {
      orderNumber: 'SO-10041',
      customerId: cust1.id,
      createdById: owner.id,
      status: SalesOrderStatus.FULFILLED,
      taxRate: 0.08,
      totalAmount: 1015.20,
      fulfilledAt: new Date(),
      lines: { create: [{ itemId: skuA.id, quantity: 4, unitPrice: 175, lineTotal: 700 }, { itemId: skuC.id, quantity: 10, unitPrice: 36, lineTotal: 360 }] },
    },
  });
  await prisma.salesOrder.create({
    data: {
      orderNumber: 'SO-10042',
      customerId: cust2.id,
      createdById: manager.id,
      status: SalesOrderStatus.CONFIRMED,
      taxRate: 0.08,
      totalAmount: 427.68,
      lines: { create: [{ itemId: skuB.id, quantity: 4, unitPrice: 99, lineTotal: 396 }] },
    },
  });

  await prisma.purchaseOrder.create({
    data: {
      poNumber: 'PO-20018',
      vendorId: vend1.id,
      createdById: manager.id,
      status: PurchaseOrderStatus.ORDERED,
      totalAmount: 720,
      lines: { create: [{ itemId: skuB.id, quantity: 15, unitCost: 48, lineTotal: 720 }] },
    },
  });

  await prisma.expense.createMany({
    data: [
      { title: 'Warehouse Lease - December', category: ExpenseCategory.RENT, amount: 1850, vendorId: vend2.id, recordedById: owner.id, status: ExpenseStatus.APPROVED },
      { title: 'Regional Freight Carrier', category: ExpenseCategory.LOGISTICS, amount: 340, vendorId: vend1.id, recordedById: manager.id, status: ExpenseStatus.PENDING },
    ],
  });

  await prisma.auditLog.create({
    data: { actorId: owner.id, action: 'SYSTEM_SEEDED', entityType: 'System', entityId: 'seed-v1' },
  });
  console.log('BusinessOS seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
