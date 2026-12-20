import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  if ((await prisma.inventoryItem.count()) > 0) return;

  const espresso = await prisma.inventoryItem.create({
    data: { sku: 'SKU-101', name: 'Commercial Espresso Grinder', stockQty: 18, unitPrice: 420 },
  });
  const filter = await prisma.inventoryItem.create({
    data: { sku: 'SKU-204', name: 'Water Filtration Cartridge Pack', stockQty: 65, unitPrice: 85 },
  });

  const customer = await prisma.partner.create({
    data: { name: 'Bluebird Roasters', kind: 'CUSTOMER', email: 'orders@bluebird.example' },
  });
  const vendor = await prisma.partner.create({
    data: { name: 'Nordic Steel Parts', kind: 'VENDOR', email: 'supply@nordicsteel.example' },
  });

  await prisma.order.createMany({
    data: [
      { orderType: 'SALES', quantity: 3, totalAmount: 1260, itemId: espresso.id, partnerId: customer.id },
      { orderType: 'PURCHASE', quantity: 20, totalAmount: 1700, itemId: filter.id, partnerId: vendor.id },
    ],
  });

  await prisma.expense.createMany({
    data: [
      { category: 'Logistics', description: 'Regional freight carrier invoice', amount: 245 },
      { category: 'Utilities', description: 'Warehouse electricity & cooling', amount: 310 },
    ],
  });

  await prisma.staffMember.createMany({
    data: [
      { name: 'Maya Lin', role: 'ADMIN', email: 'maya@businessos.local', active: true },
      { name: 'Carlos Vega', role: 'OPS', email: 'carlos@businessos.local', active: true },
    ],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
