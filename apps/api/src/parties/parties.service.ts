import { Injectable, NotFoundException } from '@nestjs/common';
import { PartyType } from '@prisma/client';
import { AuditService } from '../common/audit.service';
import { PrismaService } from '../common/prisma.service';
import { CreatePartyDto, UpdatePartyDto } from './parties.dto';

@Injectable()
export class PartiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  findAll(type?: PartyType, search?: string) {
    return this.prisma.party.findMany({
      where: {
        ...(type ? { type } : {}),
        ...(search
          ? { name: { contains: search.trim(), mode: 'insensitive' } }
          : {}),
      },
      orderBy: [{ active: 'desc' }, { name: 'asc' }],
    });
  }

  async create(actorId: string, dto: CreatePartyDto) {
    const party = await this.prisma.party.create({
      data: {
        type: dto.type,
        name: dto.name.trim(),
        email: dto.email?.trim() || null,
        phone: dto.phone?.trim() || null,
        taxId: dto.taxId?.trim() || null,
        address: dto.address?.trim() || null,
        paymentTerms: dto.paymentTerms ?? 30,
      },
    });
    await this.audit.log({
      actorId,
      action: 'PARTY_CREATED',
      entityType: 'Party',
      entityId: party.id,
      metadata: { type: party.type, name: party.name },
    });
    return party;
  }

  async update(actorId: string, id: string, dto: UpdatePartyDto) {
    const exists = await this.prisma.party.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Party record not found');

    const updated = await this.prisma.party.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        email: dto.email?.trim(),
        phone: dto.phone?.trim(),
        address: dto.address?.trim(),
        paymentTerms: dto.paymentTerms,
        active: dto.active,
      },
    });
    await this.audit.log({
      actorId,
      action: 'PARTY_UPDATED',
      entityType: 'Party',
      entityId: id,
    });
    return updated;
  }
}
