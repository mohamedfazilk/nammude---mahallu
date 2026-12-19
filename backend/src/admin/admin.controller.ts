import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AdminService } from './admin.service';
import { CreateCommitteeMemberDto, UpdateCommitteeMemberDto } from './dto/committee.dto';
import {
  CreateContributionDto,
  GenerateMonthlyContributionsDto,
  UpdateContributionDto,
} from './dto/contribution.dto';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { CreateFamilyDto, UpdateFamilyDto } from './dto/family.dto';
import { CreateMemberDto, UpdateMemberDto } from './dto/member.dto';
import { CreatePaymentDto } from './dto/payment.dto';
import { UpdateMahalluSettingsDto, UpdatePrayerTimingsDto } from './dto/settings.dto';
import { UpdateAnnouncementDto, UpdateEventDto } from './dto/update-content.dto';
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

  // Families
  @Get('families')
  async getFamilies(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getFamilies(user) };
  }

  @Post('families')
  @ApiCreatedResponse({ description: 'Create a new household family.' })
  async createFamily(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateFamilyDto) {
    return { data: await this.adminService.createFamily(user, dto) };
  }

  @Patch('families/:id')
  async updateFamily(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateFamilyDto,
  ) {
    return { data: await this.adminService.updateFamily(user, id, dto) };
  }

  @Delete('families/:id')
  async deleteFamily(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { data: await this.adminService.deleteFamily(user, id) };
  }

  // Members
  @Get('members')
  async getMembers(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getMembers(user) };
  }

  @Post('members')
  @ApiCreatedResponse({ description: 'Add a member to a family and optionally provision login.' })
  async createMember(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateMemberDto) {
    return { data: await this.adminService.createMember(user, dto) };
  }

  @Patch('members/:id')
  async updateMember(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateMemberDto,
  ) {
    return { data: await this.adminService.updateMember(user, id, dto) };
  }

  @Delete('members/:id')
  async deleteMember(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { data: await this.adminService.deleteMember(user, id) };
  }

  // Contributions
  @Get('contributions')
  async getContributions(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getContributions(user) };
  }

  @Post('contributions')
  @ApiCreatedResponse({ description: 'Assess a contribution for a family.' })
  async createContribution(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateContributionDto,
  ) {
    return { data: await this.adminService.createContribution(user, dto) };
  }

  @Post('contributions/generate-monthly')
  @ApiCreatedResponse({ description: 'Generate monthly vari assessments for all active families.' })
  async generateMonthlyContributions(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: GenerateMonthlyContributionsDto,
  ) {
    return { data: await this.adminService.generateMonthlyContributions(user, dto) };
  }

  @Patch('contributions/:id')
  async updateContribution(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateContributionDto,
  ) {
    return { data: await this.adminService.updateContribution(user, id, dto) };
  }

  @Delete('contributions/:id')
  async deleteContribution(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { data: await this.adminService.deleteContribution(user, id) };
  }

  // Payments & Receipts
  @Get('payments')
  async getPayments(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getPayments(user) };
  }

  @Post('payments')
  @ApiCreatedResponse({ description: 'Record a payment and issue an immutable receipt.' })
  async recordPayment(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreatePaymentDto) {
    return { data: await this.adminService.recordPayment(user, dto) };
  }

  @Post('payments/:id/reverse')
  async reversePayment(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { data: await this.adminService.reversePayment(user, id) };
  }

  // Service Requests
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

  // Announcements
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

  @Patch('announcements/:id')
  async updateAnnouncement(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateAnnouncementDto,
  ) {
    return { data: await this.adminService.updateAnnouncement(user, id, dto) };
  }

  @Delete('announcements/:id')
  async deleteAnnouncement(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { data: await this.adminService.deleteAnnouncement(user, id) };
  }

  // Events
  @Get('events')
  async getEvents(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getEvents(user) };
  }

  @Post('events')
  @ApiCreatedResponse({ description: 'Create a new Mahallu event.' })
  async createEvent(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateEventDto) {
    return { data: await this.adminService.createEvent(user, dto) };
  }

  @Patch('events/:id')
  async updateEvent(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateEventDto,
  ) {
    return { data: await this.adminService.updateEvent(user, id, dto) };
  }

  @Delete('events/:id')
  async deleteEvent(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { data: await this.adminService.deleteEvent(user, id) };
  }

  // Committee
  @Get('committee')
  async getCommittee(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getCommittee(user) };
  }

  @Post('committee')
  @ApiCreatedResponse({ description: 'Add a committee member.' })
  async createCommitteeMember(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCommitteeMemberDto,
  ) {
    return { data: await this.adminService.createCommitteeMember(user, dto) };
  }

  @Patch('committee/:id')
  async updateCommitteeMember(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateCommitteeMemberDto,
  ) {
    return { data: await this.adminService.updateCommitteeMember(user, id, dto) };
  }

  @Delete('committee/:id')
  async deleteCommitteeMember(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { data: await this.adminService.deleteCommitteeMember(user, id) };
  }

  // Reports & Settings
  @Get('reports')
  async getReports(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getReports(user) };
  }

  @Get('settings')
  async getSettings(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.adminService.getSettings(user) };
  }

  @Patch('settings')
  async updateSettings(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateMahalluSettingsDto,
  ) {
    return { data: await this.adminService.updateSettings(user, dto) };
  }

  @Patch('settings/prayer-timings')
  async updatePrayerTimings(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePrayerTimingsDto,
  ) {
    return { data: await this.adminService.updatePrayerTimings(user, dto) };
  }
}
