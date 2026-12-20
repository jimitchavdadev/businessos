import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Role, SalesOrderStatus } from '@prisma/client';
import { AuthUser, CurrentUser, Roles } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { CreateSalesOrderDto } from './sales-orders.dto';
import { SalesOrdersService } from './sales-orders.service';

@ApiTags('sales-orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sales-orders')
export class SalesOrdersController {
  constructor(private readonly salesService: SalesOrdersService) {}

  @Get()
  @ApiQuery({ name: 'status', enum: SalesOrderStatus, required: false })
  findAll(@Query('status') status?: SalesOrderStatus) {
    return this.salesService.findAll(status);
  }

  @Post()
  @Roles(Role.OWNER, Role.MANAGER, Role.STAFF)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateSalesOrderDto) {
    return this.salesService.create(user.id, dto);
  }

  @Post(':id/fulfill')
  @Roles(Role.OWNER, Role.MANAGER, Role.STAFF)
  fulfill(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.salesService.fulfill(user.id, id);
  }

  @Post(':id/cancel')
  @Roles(Role.OWNER, Role.MANAGER)
  cancel(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.salesService.cancel(user.id, id);
  }
}
