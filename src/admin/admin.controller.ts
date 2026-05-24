import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { AdminService } from './admin.service';
import { AdminAuthService } from './admin-auth.service';
import { AdminStatsService } from './admin-stats.service';

import { AdminJwtGuard } from '../common/guards/admin-jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

import { LoginAdminDto } from './dto/login-admin.dto';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { ModeratePropertyDto } from './dto/moderate-property.dto';
import { UserQueryDto, PaginationDto } from './dto/query-filters.dto';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly adminAuthService: AdminAuthService,
    private readonly adminStatsService: AdminStatsService,
  ) {}

  // ─── AUTHENTICATION (Public — No Guard) ─────────────────────────

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginAdminDto) {
    return this.adminAuthService.login(dto);
  }

  // ─── ADMIN ACCOUNT MANAGEMENT ───────────────────────────────────

  @Get('accounts/me')
  @UseGuards(AdminJwtGuard)
  getMe(@CurrentUser() admin: any) {
    return this.adminAuthService.findAdminById(admin.id);
  }

  @Post('accounts')
  @UseGuards(AdminJwtGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  createAdmin(@Body() dto: CreateAdminDto) {
    return this.adminAuthService.createAdmin(dto);
  }

  @Get('accounts')
  @UseGuards(AdminJwtGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  listAdmins() {
    return this.adminAuthService.listAdmins();
  }

  // ─── DASHBOARD ──────────────────────────────────────────────────

  @Get('dashboard/stats')
  @UseGuards(AdminJwtGuard)
  getDashboardStats() {
    return this.adminStatsService.getDashboardStats();
  }

  @Get('dashboard/user-growth')
  @UseGuards(AdminJwtGuard)
  getUserGrowth(@Query('days') days: number) {
    return this.adminStatsService.getUserGrowthChart(days);
  }

  // ─── USER MANAGEMENT ────────────────────────────────────────────

  @Get('users')
  @UseGuards(AdminJwtGuard)
  getAllUsers(@Query() query: UserQueryDto) {
    return this.adminService.getAllUsers(query);
  }

  @Get('users/:id')
  @UseGuards(AdminJwtGuard)
  getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.getUserById(id);
  }

  @Patch('users/:id/status')
  @UseGuards(AdminJwtGuard)
  updateUserStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() admin: any,
    @Req() req: Request,
  ) {
    return this.adminService.updateUserStatus(id, dto, admin, req.ip);
  }

  @Delete('users/:id')
  @UseGuards(AdminJwtGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  deleteUser(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: any,
    @Req() req: Request,
  ) {
    return this.adminService.deleteUser(id, admin, req.ip);
  }

  // ─── PROPERTY MODERATION ────────────────────────────────────────

  @Get('properties')
  @UseGuards(AdminJwtGuard)
  getAllProperties(@Query() query: UserQueryDto) {
    return this.adminService.getAllProperties(query);
  }

  @Patch('properties/:id/moderate')
  @UseGuards(AdminJwtGuard)
  moderateProperty(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ModeratePropertyDto,
    @CurrentUser() admin: any,
    @Req() req: Request,
  ) {
    return this.adminService.moderateProperty(id, dto, admin, req.ip);
  }
}