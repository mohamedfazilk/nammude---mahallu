import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateServiceRequestDto } from './dto/create-service-request.dto';
import type { UpdateMemberProfileDto } from './dto/update-member-profile.dto';

@Injectable()
export class MemberService {
  constructor(private readonly prisma: PrismaService) {}

  private assertFamilyScope(user: AuthenticatedUser): string {
    if (!user.familyId) {
      throw new ForbiddenException('No family household is linked to this account.');
    }
    return user.familyId;
  }

  async getOverview(user: AuthenticatedUser) {
    const familyId = this.assertFamilyScope(user);
    const [family, contributions, recentReceipts, requests, announcements] = await Promise.all([
      this.prisma.family.findFirst({
        where: { id: familyId, mahalluId: user.mahalluId, deletedAt: null },
        include: {
          members: {
            where: { deletedAt: null },
            orderBy: [{ isHead: 'desc' }, { fullName: 'asc' }],
          },
        },
      }),
      this.prisma.contribution.findMany({
        where: { mahalluId: user.mahalluId, familyId },
        orderBy: { dueDate: 'desc' },
      }),
      this.prisma.receipt.findMany({
        where: {
          mahalluId: user.mahalluId,
          payment: { familyId },
        },
        include: {
          payment: {
            include: {
              contribution: { select: { title: true, type: true, periodLabel: true } },
            },
          },
        },
        orderBy: { issuedAt: 'desc' },
        take: 5,
      }),
      this.prisma.serviceRequest.findMany({
        where: { mahalluId: user.mahalluId, familyId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      this.prisma.announcement.findMany({
        where: { mahalluId: user.mahalluId },
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
        take: 4,
      }),
    ]);

    if (!family) {
      throw new NotFoundException('Family record not found.');
    }

    const totalDue = contributions.reduce(
      (sum, item) => sum + Math.max(0, Number(item.amount) - Number(item.paidAmount)),
      0,
    );
    const totalPaid = contributions.reduce((sum, item) => sum + Number(item.paidAmount), 0);
    const openRequests = requests.filter(
      (req) => req.status === 'SUBMITTED' || req.status === 'IN_REVIEW',
    ).length;

    return {
      family: {
        id: family.id,
        familyCode: family.familyCode,
        houseName: family.houseName,
        wardName: family.wardName,
        status: family.status,
        memberCount: family.members.length,
      },
      summary: {
        pendingBalance: totalDue,
        totalPaid,
        openRequests,
        receiptCount: recentReceipts.length,
      },
      recentReceipts: recentReceipts.map((item) => ({
        id: item.id,
        receiptNumber: item.receiptNumber,
        issuedAt: item.issuedAt,
        amount: Number(item.payment.amount),
        method: item.payment.method,
        contributionTitle: item.payment.contribution.title,
      })),
      recentRequests: requests,
      announcements,
    };
  }

  async getFamily(user: AuthenticatedUser) {
    const familyId = this.assertFamilyScope(user);
    const family = await this.prisma.family.findFirst({
      where: { id: familyId, mahalluId: user.mahalluId, deletedAt: null },
      include: {
        members: {
          where: { deletedAt: null },
          orderBy: [{ isHead: 'desc' }, { age: 'desc' }, { fullName: 'asc' }],
        },
      },
    });
    if (!family) {
      throw new NotFoundException('Family record not found.');
    }
    return {
      ...family,
      monthlyVari: Number(family.monthlyVari),
    };
  }

  async getContributions(user: AuthenticatedUser) {
    const familyId = this.assertFamilyScope(user);
    const rows = await this.prisma.contribution.findMany({
      where: { mahalluId: user.mahalluId, familyId },
      orderBy: { dueDate: 'desc' },
    });
    return rows.map((row) => ({
      ...row,
      amount: Number(row.amount),
      paidAmount: Number(row.paidAmount),
      balance: Math.max(0, Number(row.amount) - Number(row.paidAmount)),
    }));
  }

  async getReceipts(user: AuthenticatedUser) {
    const familyId = this.assertFamilyScope(user);
    const receipts = await this.prisma.receipt.findMany({
      where: { mahalluId: user.mahalluId, payment: { familyId } },
      include: {
        payment: {
          include: {
            contribution: { select: { title: true, type: true, periodLabel: true } },
            family: { select: { familyCode: true, houseName: true } },
          },
        },
      },
      orderBy: { issuedAt: 'desc' },
    });
    return receipts.map((item) => ({
      id: item.id,
      receiptNumber: item.receiptNumber,
      issuedAt: item.issuedAt,
      amount: Number(item.payment.amount),
      method: item.payment.method,
      referenceNo: item.payment.referenceNo,
      status: item.payment.status,
      paidAt: item.payment.paidAt,
      contributionTitle: item.payment.contribution.title,
      contributionType: item.payment.contribution.type,
      periodLabel: item.payment.contribution.periodLabel,
      familyCode: item.payment.family.familyCode,
      houseName: item.payment.family.houseName,
    }));
  }

  async getRequests(user: AuthenticatedUser) {
    const familyId = this.assertFamilyScope(user);
    return this.prisma.serviceRequest.findMany({
      where: { mahalluId: user.mahalluId, familyId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createRequest(user: AuthenticatedUser, dto: CreateServiceRequestDto) {
    const familyId = this.assertFamilyScope(user);
    const created = await this.prisma.serviceRequest.create({
      data: {
        mahalluId: user.mahalluId,
        familyId,
        requesterUserId: user.userId,
        category: dto.category,
        subject: dto.subject.trim(),
        description: dto.description.trim(),
        status: 'SUBMITTED',
      },
    });
    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'SERVICE_REQUEST_CREATED',
        resourceType: 'ServiceRequest',
        resourceId: created.id,
      },
    });
    return created;
  }

  async getProfile(user: AuthenticatedUser) {
    const account = await this.prisma.user.findFirst({
      where: { id: user.userId, mahalluId: user.mahalluId, deletedAt: null },
      include: {
        member: {
          include: {
            family: {
              select: {
                familyCode: true,
                houseName: true,
                wardName: true,
                addressLine: true,
              },
            },
          },
        },
        mahallu: {
          select: { name: true, nameMl: true, registrationNumber: true },
        },
      },
    });

    if (!account) {
      throw new NotFoundException('User profile not found.');
    }

    return {
      userId: account.id,
      email: account.email,
      phone: account.phone,
      fullName: account.fullName,
      fullNameMl: account.fullNameMl,
      role: account.role,
      mahallu: account.mahallu,
      member: account.member,
    };
  }

  async updateProfile(user: AuthenticatedUser, dto: UpdateMemberProfileDto) {
    const cleanPhone = dto.phone?.trim();
    await this.prisma.$transaction(async (tx) => {
      if (cleanPhone !== undefined) {
        await tx.user.updateMany({
          where: { id: user.userId, mahalluId: user.mahalluId },
          data: { phone: cleanPhone },
        });
      }
      if (user.memberId) {
        await tx.member.updateMany({
          where: { id: user.memberId, mahalluId: user.mahalluId },
          data: {
            ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
            ...(dto.occupation !== undefined ? { occupation: dto.occupation.trim() || null } : {}),
            ...(dto.bloodGroup !== undefined ? { bloodGroup: dto.bloodGroup.trim() || null } : {}),
          },
        });
      }
      await tx.auditLog.create({
        data: {
          mahalluId: user.mahalluId,
          actorUserId: user.userId,
          action: 'MEMBER_PROFILE_UPDATED',
          resourceType: 'User',
          resourceId: user.userId,
        },
      });
    });

    return this.getProfile(user);
  }
}
