import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ExpenseCategory, ExpenseStatus } from '@prisma/client';
import { AuditService } from '../common/audit.service';
import { PrismaService } from '../common/prisma.service';
import { CreateExpenseDto } from './expenses.dto';

@Injectable()
export class ExpensesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  findAll(status?: ExpenseStatus, category?: ExpenseCategory) {
    return this.prisma.expense.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(category ? { category } : {}),
      },
      include: {
        vendor: { select: { id: true, name: true } },
        recordedBy: { select: { id: true, name: true } },
      },
      orderBy: { incurredAt: 'desc' },
    });
  }

  async create(actorId: string, dto: CreateExpenseDto) {
    const expense = await this.prisma.expense.create({
      data: {
        title: dto.title.trim(),
        category: dto.category,
        amount: dto.amount,
        paymentMethod: dto.paymentMethod?.trim() || 'BANK_TRANSFER',
        vendorId: dto.vendorId || null,
        recordedById: actorId,
        incurredAt: dto.incurredAt ? new Date(dto.incurredAt) : new Date(),
        notes: dto.notes?.trim() || null,
      },
      include: { vendor: true, recordedBy: { select: { id: true, name: true } } },
    });
    await this.audit.log({
      actorId,
      action: 'EXPENSE_RECORDED',
      entityType: 'Expense',
      entityId: expense.id,
      metadata: { amount: expense.amount, category: expense.category },
    });
    return expense;
  }

  async review(actorId: string, id: string, status: ExpenseStatus) {
    if (status === ExpenseStatus.PENDING) {
      throw new BadRequestException('Review status must be APPROVED or REJECTED');
    }
    const existing = await this.prisma.expense.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Expense not found');

    const updated = await this.prisma.expense.update({
      where: { id },
      data: { status },
      include: { vendor: true, recordedBy: { select: { id: true, name: true } } },
    });
    await this.audit.log({
      actorId,
      action: `EXPENSE_${status}`,
      entityType: 'Expense',
      entityId: id,
    });
    return updated;
  }
}
