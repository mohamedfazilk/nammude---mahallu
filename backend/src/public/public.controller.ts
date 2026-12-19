import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CreateContactInquiryDto } from './dto/create-contact-inquiry.dto';
import { PublicService } from './public.service';

@ApiTags('Public')
@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('mahallu')
  @ApiOkResponse({
    description: 'Returns public Mahallu profile, contact details, and prayer timings.',
  })
  async getMahallu() {
    const data = await this.publicService.getMahalluPublicOverview();
    return { data };
  }

  @Get('committee')
  @ApiOkResponse({ description: 'Returns publicly listed Mahallu committee members.' })
  async getCommittee() {
    const data = await this.publicService.getCommittee();
    return { data };
  }

  @Get('announcements')
  @ApiOkResponse({ description: 'Returns published public announcements.' })
  async getAnnouncements() {
    const data = await this.publicService.getAnnouncements();
    return { data };
  }

  @Get('events')
  @ApiOkResponse({ description: 'Returns published public Mahallu events.' })
  async getEvents() {
    const data = await this.publicService.getEvents();
    return { data };
  }

  @Post('contact')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiCreatedResponse({ description: 'Submit a public contact inquiry to the Mahallu office.' })
  async submitContactInquiry(@Body() dto: CreateContactInquiryDto) {
    const data = await this.publicService.createContactInquiry(dto);
    return { data };
  }
}
