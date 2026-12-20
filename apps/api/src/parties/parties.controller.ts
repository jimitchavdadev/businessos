import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PartyType, Role } from '@prisma/client';
import { AuthUser, CurrentUser, Roles } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { CreatePartyDto, UpdatePartyDto } from './parties.dto';
import { PartiesService } from './parties.service';

@ApiTags('parties')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('parties')
export class PartiesController {
  constructor(private readonly partiesService: PartiesService) {}

  @Get()
  @ApiQuery({ name: 'type', enum: PartyType, required: false })
  @ApiQuery({ name: 'search', required: false })
  findAll(@Query('type') type?: PartyType, @Query('search') search?: string) {
    return this.partiesService.findAll(type, search);
  }

  @Post()
  @Roles(Role.OWNER, Role.MANAGER, Role.ACCOUNTANT)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePartyDto) {
    return this.partiesService.create(user.id, dto);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.MANAGER, Role.ACCOUNTANT)
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdatePartyDto) {
    return this.partiesService.update(user.id, id, dto);
  }
}
