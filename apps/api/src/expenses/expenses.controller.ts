import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ExpenseCategory, ExpenseStatus, Role } from '@prisma/client';
import { AuthUser, CurrentUser, Roles } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { CreateExpenseDto, ReviewExpenseDto } from './expenses.dto';
import { ExpensesService } from './expenses.service';

@ApiTags('expenses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  @ApiQuery({ name: 'status', enum: ExpenseStatus, required: false })
  @ApiQuery({ name: 'category', enum: ExpenseCategory, required: false })
  findAll(@Query('status') status?: ExpenseStatus, @Query('category') category?: ExpenseCategory) {
    return this.expensesService.findAll(status, category);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateExpenseDto) {
    return this.expensesService.create(user.id, dto);
  }

  @Patch(':id/review')
  @Roles(Role.OWNER, Role.MANAGER, Role.ACCOUNTANT)
  review(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: ReviewExpenseDto) {
    return this.expensesService.review(user.id, id, dto.status);
  }
}
