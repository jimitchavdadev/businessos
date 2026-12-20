import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuditService } from '../common/audit.service';
import { PrismaService } from '../common/prisma.service';
import { CreateUserDto, UpdateUserDto } from './users.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        active: true,
        createdAt: true,
      },
    });
  }

  async create(actorId: string, dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) throw new ConflictException('Email already exists');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.prisma.user.create({
      data: {
        email,
        name: dto.name.trim(),
        passwordHash,
        role: dto.role,
        department: dto.department?.trim() || 'Operations',
      },
      select: { id: true, email: true, name: true, role: true, department: true, active: true },
    });
    await this.audit.log({
      actorId,
      action: 'EMPLOYEE_CREATED',
      entityType: 'User',
      entityId: created.id,
      metadata: { role: created.role },
    });
    return created;
  }

  async update(actorId: string, id: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Employee not found');

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        role: dto.role,
        department: dto.department,
        active: dto.active,
      },
      select: { id: true, email: true, name: true, role: true, department: true, active: true },
    });
    await this.audit.log({
      actorId,
      action: 'EMPLOYEE_UPDATED',
      entityType: 'User',
      entityId: id,
      metadata: { role: updated.role, active: updated.active },
    });
    return updated;
  }
}
