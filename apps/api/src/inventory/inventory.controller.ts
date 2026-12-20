import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AuthUser, CurrentUser, Roles } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { AdjustStockDto, CreateItemDto } from './inventory.dto';
import { InventoryService } from './inventory.service';

@ApiTags('inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('items')
  @ApiQuery({ name: 'lowStock', required: false })
  @ApiQuery({ name: 'search', required: false })
  findAll(@Query('lowStock') lowStock?: string, @Query('search') search?: string) {
    return this.inventoryService.findAll(lowStock === 'true', search);
  }

  @Post('items')
  @Roles(Role.OWNER, Role.MANAGER)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateItemDto) {
    return this.inventoryService.create(user.id, dto);
  }

  @Post('items/:id/adjust')
  @Roles(Role.OWNER, Role.MANAGER, Role.STAFF)
  adjust(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: AdjustStockDto) {
    return this.inventoryService.adjustStock(user.id, id, dto);
  }

  @Get('movements')
  movements(@Query('itemId') itemId?: string) {
    return this.inventoryService.movements(itemId);
  }
}
