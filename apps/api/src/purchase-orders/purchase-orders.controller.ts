import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PurchaseOrderStatus, Role } from '@prisma/client';
import { AuthUser, CurrentUser, Roles } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { CreatePurchaseOrderDto } from './purchase-orders.dto';
import { PurchaseOrdersService } from './purchase-orders.service';

@ApiTags('purchase-orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly poService: PurchaseOrdersService) {}

  @Get()
  @ApiQuery({ name: 'status', enum: PurchaseOrderStatus, required: false })
  findAll(@Query('status') status?: PurchaseOrderStatus) {
    return this.poService.findAll(status);
  }

  @Post()
  @Roles(Role.OWNER, Role.MANAGER, Role.ACCOUNTANT)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePurchaseOrderDto) {
    return this.poService.create(user.id, dto);
  }

  @Post(':id/receive')
  @Roles(Role.OWNER, Role.MANAGER, Role.STAFF)
  receive(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.poService.receive(user.id, id);
  }
}
