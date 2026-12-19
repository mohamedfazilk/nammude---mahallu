import { Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateContactInquiryDto } from './dto/create-contact-inquiry.dto';

@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  private async getPrimaryMahallu() {
    const mahallu = await this.prisma.mahallu.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
      include: { prayerTiming: true },
    });
    if (!mahallu) {
      throw new NotFoundException('Active Mahallu profile was not found.');
    }
    return mahallu;
  }

  async getMahalluPublicOverview() {
    const mahallu = await this.getPrimaryMahallu();
    const [committeeCount, announcementCount, upcomingEventsCount] = await Promise.all([
      this.prisma.committeeMember.count({
        where: { mahalluId: mahallu.id, isPublic: true },
      }),
      this.prisma.announcement.count({
        where: { mahalluId: mahallu.id, isPublic: true },
      }),
      this.prisma.event.count({
        where: {
          mahalluId: mahallu.id,
          isPublic: true,
          endsAt: { gte: new Date() },
        },
      }),
    ]);

    return {
      mahallu: {
        id: mahallu.id,
        slug: mahallu.slug,
        name: mahallu.name,
        nameMl: mahallu.nameMl,
        registrationNumber: mahallu.registrationNumber,
        tagline: mahallu.tagline,
        taglineMl: mahallu.taglineMl,
        aboutSummary: mahallu.aboutSummary,
        aboutHistory: mahallu.aboutHistory,
        address: mahallu.address,
        district: mahallu.district,
        pincode: mahallu.pincode,
        phone: mahallu.phone,
        email: mahallu.email,
        officeHours: mahallu.officeHours,
        masjidName: mahallu.masjidName,
        khatheebName: mahallu.khatheebName,
      },
      prayerTiming: mahallu.prayerTiming,
      publicStats: {
        committeeMembers: committeeCount,
        publicAnnouncements: announcementCount,
        upcomingEvents: upcomingEventsCount,
      },
    };
  }

  async getCommittee() {
    const mahallu = await this.getPrimaryMahallu();
    return this.prisma.committeeMember.findMany({
      where: { mahalluId: mahallu.id, isPublic: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        nameMl: true,
        roleTitle: true,
        roleTitleMl: true,
        termLabel: true,
        phonePublic: true,
        emailPublic: true,
      },
    });
  }

  async getAnnouncements() {
    const mahallu = await this.getPrimaryMahallu();
    return this.prisma.announcement.findMany({
      where: { mahalluId: mahallu.id, isPublic: true },
      orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
      select: {
        id: true,
        title: true,
        titleMl: true,
        summary: true,
        body: true,
        category: true,
        isPinned: true,
        publishedAt: true,
      },
    });
  }

  async getEvents() {
    const mahallu = await this.getPrimaryMahallu();
    return this.prisma.event.findMany({
      where: { mahalluId: mahallu.id, isPublic: true },
      orderBy: { startsAt: 'asc' },
      select: {
        id: true,
        title: true,
        titleMl: true,
        description: true,
        venue: true,
        startsAt: true,
        endsAt: true,
        publishedAt: true,
      },
    });
  }

  async createContactInquiry(dto: CreateContactInquiryDto) {
    const mahallu = await this.getPrimaryMahallu();
    const referenceId = `INQ-${randomBytes(3).toString('hex').toUpperCase()}`;
    const created = await this.prisma.contactInquiry.create({
      data: {
        mahalluId: mahallu.id,
        name: dto.name.trim(),
        phone: dto.phone.trim(),
        email: dto.email?.trim() || null,
        subject: dto.subject.trim(),
        message: dto.message.trim(),
        referenceId,
      },
      select: {
        referenceId: true,
        createdAt: true,
      },
    });
    return created;
  }
}
