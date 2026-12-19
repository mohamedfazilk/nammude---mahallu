import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';
import { UpdateMemberProfileDto } from './dto/update-member-profile.dto';
import { MemberService } from './member.service';

@ApiTags('Member Portal')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('member')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Get('overview')
  @ApiOkResponse({ description: 'Returns member dashboard summary scoped to own family.' })
  async getOverview(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.memberService.getOverview(user) };
  }

  @Get('family')
  @ApiOkResponse({ description: 'Returns own household and family members.' })
  async getFamily(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.memberService.getFamily(user) };
  }

  @Get('contributions')
  @ApiOkResponse({ description: 'Returns contributions assessed to own family.' })
  async getContributions(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.memberService.getContributions(user) };
  }

  @Get('receipts')
  @ApiOkResponse({ description: 'Returns payment receipts issued to own family.' })
  async getReceipts(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.memberService.getReceipts(user) };
  }

  @Get('requests')
  @ApiOkResponse({ description: 'Returns service requests submitted by own family.' })
  async getRequests(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.memberService.getRequests(user) };
  }

  @Post('requests')
  @ApiCreatedResponse({ description: 'Submits a new service request for own family.' })
  async createRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateServiceRequestDto,
  ) {
    return { data: await this.memberService.createRequest(user, dto) };
  }

  @Get('profile')
  @ApiOkResponse({ description: 'Returns current member profile.' })
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.memberService.getProfile(user) };
  }

  @Patch('profile')
  @ApiOkResponse({ description: 'Updates allowed personal contact details.' })
  async updateProfile(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateMemberProfileDto) {
    return { data: await this.memberService.updateProfile(user, dto) };
  }
}
