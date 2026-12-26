import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PartyType, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { PrismaService } from '../../src/common/prisma.service';

describe('BusinessOS API E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let ownerToken: string;
  let staffToken: string;
  let customerId: string;
  let vendorId: string;
  let itemId: string;

  beforeAll(async () => {
    process.env.DATABASE_URL =
      process.env.TEST_DATABASE_URL ||
      'postgresql://businessos:businessos_dev@localhost:5432/businessos_test?schema=public';
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);

    await prisma.auditLog.deleteMany();
    await prisma.stockMovement.deleteMany();
    await prisma.salesOrderLine.deleteMany();
    await prisma.salesOrder.deleteMany();
    await prisma.purchaseOrderLine.deleteMany();
    await prisma.purchaseOrder.deleteMany();
    await prisma.expense.deleteMany();
    await prisma.item.deleteMany();
    await prisma.party.deleteMany();
    await prisma.user.deleteMany();

    const hash = await bcrypt.hash('TestPass123!', 10);
    await prisma.user.createMany({
      data: [
        { email: 'owner@test.local', name: 'Owner', passwordHash: hash, role: Role.OWNER },
        { email: 'staff@test.local', name: 'Staff', passwordHash: hash, role: Role.STAFF },
      ],
    });
    const cust = await prisma.party.create({ data: { type: PartyType.CUSTOMER, name: 'Test Customer' } });
    const vend = await prisma.party.create({ data: { type: PartyType.VENDOR, name: 'Test Vendor' } });
    const item = await prisma.item.create({
      data: { sku: 'TST-001', name: 'Test Scanner', category: 'Hardware', unitCost: 20, salePrice: 50, stockQty: 10 },
    });
    customerId = cust.id;
    vendorId = vend.id;
    itemId = item.id;

    const ownerLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'owner@test.local', password: 'TestPass123!' })
      .expect(201);
    ownerToken = ownerLogin.body.accessToken;

    const staffLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'staff@test.local', password: 'TestPass123!' })
      .expect(201);
    staffToken = staffLogin.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects unauthenticated access and enforces RBAC on users list', async () => {
    await request(app.getHttpServer()).get('/api/reports/cash-summary').expect(401);
    await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${staffToken}`)
      .expect(403);
  });

  it('runs full PO receive -> Sales Order fulfill -> Expense approval -> Cash summary workflow', async () => {
    const poRes = await request(app.getHttpServer())
      .post('/api/purchase-orders')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ vendorId, lines: [{ itemId, quantity: 5 }] })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/purchase-orders/${poRes.body.id}/receive`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(201);

    const soRes = await request(app.getHttpServer())
      .post('/api/sales-orders')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ customerId, lines: [{ itemId, quantity: 3 }] })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/sales-orders/${soRes.body.id}/fulfill`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(201);

    const expRes = await request(app.getHttpServer())
      .post('/api/expenses')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ title: 'Shipping Boxes', category: 'SUPPLIES', amount: 45 })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/expenses/${expRes.body.id}/review`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'APPROVED' })
      .expect(200);

    const summary = await request(app.getHttpServer())
      .get('/api/reports/cash-summary')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);

    expect(summary.body.revenue).toBe(162);
    expect(summary.body.purchases).toBe(100);
    expect(summary.body.expenses).toBe(45);
    expect(summary.body.netCashFlow).toBe(17);

    const invRes = await request(app.getHttpServer())
      .get('/api/inventory/items')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    expect(invRes.body[0].stockQty).toBe(12);
  });

  it('rejects negative stock adjustments', async () => {
    await request(app.getHttpServer())
      .post(`/api/inventory/items/${itemId}/adjust`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ quantityDelta: -999 })
      .expect(400);
  });

  it('rejects invalid payloads, duplicate SKUs, and supports cancelling confirmed sales orders', async () => {
    await request(app.getHttpServer())
      .post('/api/inventory/items')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ sku: 'TST-001', name: 'Dup', category: 'Hardware', unitCost: 10, salePrice: 20 })
      .expect(409);

    await request(app.getHttpServer())
      .post('/api/sales-orders')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ customerId, lines: [] })
      .expect(400);

    const soRes = await request(app.getHttpServer())
      .post('/api/sales-orders')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ customerId, lines: [{ itemId, quantity: 1 }] })
      .expect(201);

    const cancelled = await request(app.getHttpServer())
      .post(`/api/sales-orders/${soRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(201);
    expect(cancelled.body.status).toBe('CANCELLED');
  });
});
