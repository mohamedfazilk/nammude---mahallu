import { Injectable, NotFoundException } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateAnnouncementDto } from './dto/create-announcement.dto';
import type { CreateEventDto } from './dto/create-event.dto';
import type { UpdateRequestStatusDto } from './dto/update-request-status.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(user: AuthenticatedUser) {
    const mahalluId = user.mahalluId;
    const [
      familiesCount,
      membersCount,
      contributions,
      completedPayments,
      openRequestsCount,
      recentRequests,
      recentPayments,
    ] = await Promise.all([
      this.prisma.family.count({ where: { mahalluId, deletedAt: null } }),
      this.prisma.member.count({ where: { mahalluId, deletedAt: null } }),
      this.prisma.contribution.findMany({ where: { mahalluId } }),
      this.prisma.payment.findMany({
        where: { mahalluId, status: 'COMPLETED' },
        orderBy: { paidAt: 'desc' },
      }),
      this.prisma.serviceRequest.count({
        where: { mahalluId, status: { in: ['SUBMITTED', 'IN_REVIEW'] } },
      }),
      this.prisma.serviceRequest.findMany({
        where: { mahalluId },
        include: { family: { select: { familyCode: true, houseName: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      this.prisma.payment.findMany({
        where: { mahalluId },
        include: {
          family: { select: { familyCode: true, houseName: true } },
          contribution: { select: { title: true, type: true } },
          receipt: { select: { receiptNumber: true } },
        },
        orderBy: { paidAt: 'desc' },
        take: 5,
      }),
    ]);

    const totalAssessed = contributions.reduce((sum, c) => sum + Number(c.amount), 0);
    const totalCollected = completedPayments.reduce((sum, p) => sum + Number(p.amount), 0);
    const pendingArrears = contributions.reduce(
      (sum, c) => sum + Math.max(0, Number(c.amount) - Number(c.paidAmount)),
      0,
    );

    return {
      metrics: {
        familiesCount,
        membersCount,
        totalAssessed,
        totalCollected,
        pendingArrears,
        openRequestsCount,
      },
      recentRequests: recentRequests.map((r) => ({
        id: r.id,
        category: r.category,
        subject: r.subject,
        status: r.status,
        createdAt: r.createdAt,
        familyCode: r.family.familyCode,
        houseName: r.family.houseName,
      })),
      recentPayments: recentPayments.map((p) => ({
        id: p.id,
        amount: Number(p.amount),
        method: p.method,
        status: p.status,
        paidAt: p.paidAt,
        familyCode: p.family.familyCode,
        houseName: p.family.houseName,
        contributionTitle: p.contribution.title,
        receiptNumber: p.receipt?.receiptNumber ?? null,
      })),
    };
  }

  async getFamilies(user: AuthenticatedUser) {
    const families = await this.prisma.family.findMany({
      where: { mahalluId: user.mahalluId, deletedAt: null },
      include: {
        members: {
          where: { deletedAt: null },
          select: { id: true, fullName: true, isHead: true, phone: true },
        },
      },
      orderBy: { familyCode: 'asc' },
    });

    return families.map((f) => {
      const head = f.members.find((m) => m.isHead) ?? f.members[0];
      return {
        id: f.id,
        familyCode: f.familyCode,
        houseName: f.houseName,
        houseNameMl: f.houseNameMl,
        wardName: f.wardName,
        addressLine: f.addressLine,
        rationCategory: f.rationCategory,
        monthlyVari: Number(f.monthlyVari),
        status: f.status,
        memberCount: f.members.length,
        headName: head?.fullName ?? 'Unassigned',
        headPhone: head?.phone ?? null,
      };
    });
  }

  async getMembers(user: AuthenticatedUser) {
    return this.prisma.member.findMany({
      where: { mahalluId: user.mahalluId, deletedAt: null },
      include: {
        family: { select: { familyCode: true, houseName: true, wardName: true } },
      },
      orderBy: [{ family: { familyCode: 'asc' } }, { isHead: 'desc' }, { fullName: 'asc' }],
    });
  }

  async getContributions(user: AuthenticatedUser) {
    const rows = await this.prisma.contribution.findMany({
      where: { mahalluId: user.mahalluId },
      include: {
        family: { select: { familyCode: true, houseName: true, wardName: true } },
      },
      orderBy: [{ dueDate: 'desc' }, { family: { familyCode: 'asc' } }],
    });
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      type: row.type,
      periodLabel: row.periodLabel,
      amount: Number(row.amount),
      paidAmount: Number(row.paidAmount),
      balance: Math.max(0, Number(row.amount) - Number(row.paidAmount)),
      dueDate: row.dueDate,
      status: row.status,
      familyCode: row.family.familyCode,
      houseName: row.family.houseName,
      wardName: row.family.wardName,
    }));
  }

  async getPayments(user: AuthenticatedUser) {
    const rows = await this.prisma.payment.findMany({
      where: { mahalluId: user.mahalluId },
      include: {
        family: { select: { familyCode: true, houseName: true } },
        contribution: { select: { title: true, type: true, periodLabel: true } },
        receipt: { select: { receiptNumber: true, issuedAt: true } },
      },
      orderBy: { paidAt: 'desc' },
    });
    return rows.map((p) => ({
      id: p.id,
      amount: Number(p.amount),
      method: p.method,
      referenceNo: p.referenceNo,
      status: p.status,
      paidAt: p.paidAt,
      familyCode: p.family.familyCode,
      houseName: p.family.houseName,
      contributionTitle: p.contribution.title,
      contributionType: p.contribution.type,
      receiptNumber: p.receipt?.receiptNumber ?? null,
    }));
  }

  async getRequests(user: AuthenticatedUser) {
    const rows = await this.prisma.serviceRequest.findMany({
      where: { mahalluId: user.mahalluId },
      include: {
        family: { select: { familyCode: true, houseName: true, wardName: true } },
        requester: { select: { fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      category: r.category,
      subject: r.subject,
      description: r.description,
      status: r.status,
      assignedTo: r.assignedTo,
      resolutionNote: r.resolutionNote,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      familyCode: r.family.familyCode,
      houseName: r.family.houseName,
      wardName: r.family.wardName,
      requesterName: r.requester.fullName,
    }));
  }

  async updateRequestStatus(
    user: AuthenticatedUser,
    requestId: string,
    dto: UpdateRequestStatusDto,
  ) {
    const existing = await this.prisma.serviceRequest.findFirst({
      where: { id: requestId, mahalluId: user.mahalluId },
    });
    if (!existing) {
      throw new NotFoundException('Service request not found.');
    }

    const updated = await this.prisma.serviceRequest.update({
      where: { id: existing.id },
      data: {
        status: dto.status,
        assignedTo: user.fullName,
        ...(dto.resolutionNote !== undefined
          ? { resolutionNote: dto.resolutionNote.trim() || null }
          : {}),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: `SERVICE_REQUEST_${dto.status}`,
        resourceType: 'ServiceRequest',
        resourceId: existing.id,
      },
    });

    return updated;
  }

  async getAnnouncements(user: AuthenticatedUser) {
    return this.prisma.announcement.findMany({
      where: { mahalluId: user.mahalluId },
      orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
    });
  }

  async createAnnouncement(user: AuthenticatedUser, dto: CreateAnnouncementDto) {
    const created = await this.prisma.announcement.create({
      data: {
        mahalluId: user.mahalluId,
        title: dto.title.trim(),
        titleMl: dto.titleMl?.trim() || null,
        summary: dto.summary.trim(),
        body: dto.body.trim(),
        category: dto.category.trim(),
        isPublic: dto.isPublic,
        isPinned: dto.isPinned ?? false,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'ANNOUNCEMENT_CREATED',
        resourceType: 'Announcement',
        resourceId: created.id,
      },
    });

    return created;
  }

  async getEvents(user: AuthenticatedUser) {
    return this.prisma.event.findMany({
      where: { mahalluId: user.mahalluId },
      orderBy: { startsAt: 'asc' },
    });
  }

  async createEvent(user: AuthenticatedUser, dto: CreateEventDto) {
    const created = await this.prisma.event.create({
      data: {
        mahalluId: user.mahalluId,
        title: dto.title.trim(),
        titleMl: dto.titleMl?.trim() || null,
        description: dto.description.trim(),
        venue: dto.venue.trim(),
        startsAt: new Date(dto.startsAt),
        endsAt: new Date(dto.endsAt),
        isPublic: dto.isPublic,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'EVENT_CREATED',
        resourceType: 'Event',
        resourceId: created.id,
      },
    });

    return created;
  }

  async getCommittee(user: AuthenticatedUser) {
    return this.prisma.committeeMember.findMany({
      where: { mahalluId: user.mahalluId },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async getReports(user: AuthenticatedUser) {
    const [contributions, payments, requests, families] = await Promise.all([
      this.prisma.contribution.findMany({ where: { mahalluId: user.mahalluId } }),
      this.prisma.payment.findMany({
        where: { mahalluId: user.mahalluId, status: 'COMPLETED' },
      }),
      this.prisma.serviceRequest.findMany({ where: { mahalluId: user.mahalluId } }),
      this.prisma.family.findMany({
        where: { mahalluId: user.mahalluId, deletedAt: null },
        select: { wardName: true, status: true },
      }),
    ]);

    const byContributionType = contributions.reduce<
      Record<string, { assessed: number; collected: number; count: number }>
    >((acc, item) => {
      const bucket = acc[item.type] ?? { assessed: 0, collected: 0, count: 0 };
      bucket.assessed += Number(item.amount);
      bucket.collected += Number(item.paidAmount);
      bucket.count += 1;
      acc[item.type] = bucket;
      return acc;
    }, {});

    const byPaymentMethod = payments.reduce<Record<string, { total: number; count: number }>>(
      (acc, item) => {
        const bucket = acc[item.method] ?? { total: 0, count: 0 };
        bucket.total += Number(item.amount);
        bucket.count += 1;
        acc[item.method] = bucket;
        return acc;
      },
      {},
    );

    const byRequestStatus = requests.reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = (acc[item.status] ?? 0) + 1;
      return acc;
    }, {});

    const byWard = families.reduce<Record<string, number>>((acc, item) => {
      acc[item.wardName] = (acc[item.wardName] ?? 0) + 1;
      return acc;
    }, {});

    return {
      byContributionType,
      byPaymentMethod,
      byRequestStatus,
      byWard,
    };
  }

  async getSettings(user: AuthenticatedUser) {
    const mahallu = await this.prisma.mahallu.findUnique({
      where: { id: user.mahalluId },
      include: { prayerTiming: true },
    });
    if (!mahallu) {
      throw new NotFoundException('Mahallu settings not found.');
    }
    return mahallu;
  }
}
