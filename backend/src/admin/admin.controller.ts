import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AdminService } from './admin.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateRequestStatusDto } from './dto/update-request-status.dto';

@ApiTags('Admin Portal')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  @ApiOkResponse({ description: 'Returns tenant-scoped Mahallu administrative summary.' })
  async getOverview(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getOverview(user) };
  }

  @Get('families')
  async getFamilies(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getFamilies(user) };
  }

  @Get('members')
  async getMembers(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getMembers(user) };
  }

  @Get('contributions')
  async getContributions(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getContributions(user) };
  }

  @Get('payments')
  async getPayments(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getPayments(user) };
  }

  @Get('requests')
  async getRequests(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getRequests(user) };
  }

  @Patch('requests/:id')
  async updateRequestStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') requestId: string,
    @Body() dto: UpdateRequestStatusDto,
  ) {
    return { data: await this.adminService.updateRequestStatus(user, requestId, dto) };
  }

  @Get('announcements')
  async getAnnouncements(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getAnnouncements(user) };
  }

  @Post('announcements')
  @ApiCreatedResponse({ description: 'Publish a new public or member-only announcement.' })
  async createAnnouncement(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAnnouncementDto,
  ) {
    return { data: await this.adminService.createAnnouncement(user, dto) };
  }

  @Get('events')
  async getEvents(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getEvents(user) };
  }

  @Post('events')
  @ApiCreatedResponse({ description: 'Create a new Mahallu event.' })
  async createEvent(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateEventDto) {
    return { data: await this.adminService.createEvent(user, dto) };
  }

  @Get('committee')
  async getCommittee(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getCommittee(user) };
  }

  @Get('reports')
  async getReports(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getReports(user) };
  }

  @Get('settings')
  async getSettings(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getSettings(user) };
  }
}
