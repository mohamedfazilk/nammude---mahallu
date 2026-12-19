import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import type { AuthenticatedUser } from '../auth/auth.types';
import { hashPassword } from '../common/security/crypto.util';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateCommitteeMemberDto, UpdateCommitteeMemberDto } from './dto/committee.dto';
import type {
  CreateContributionDto,
  GenerateMonthlyContributionsDto,
  UpdateContributionDto,
} from './dto/contribution.dto';
import type { CreateAnnouncementDto } from './dto/create-announcement.dto';
import type { CreateEventDto } from './dto/create-event.dto';
import type { CreateFamilyDto, UpdateFamilyDto } from './dto/family.dto';
import type { CreateMemberDto, UpdateMemberDto } from './dto/member.dto';
import type { CreatePaymentDto } from './dto/payment.dto';
import type { UpdateMahalluSettingsDto, UpdatePrayerTimingsDto } from './dto/settings.dto';
import type { UpdateAnnouncementDto, UpdateEventDto } from './dto/update-content.dto';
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
      (sum, c) =>
        c.status === 'EXEMPT' ? sum : sum + Math.max(0, Number(c.amount) - Number(c.paidAmount)),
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

  // -------------------- FAMILIES --------------------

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

  async createFamily(user: AuthenticatedUser, dto: CreateFamilyDto) {
    const familyCode = dto.familyCode.trim().toUpperCase();
    const duplicate = await this.prisma.family.findFirst({
      where: { mahalluId: user.mahalluId, familyCode },
    });
    if (duplicate) {
      throw new ConflictException(`Family code ${familyCode} already exists.`);
    }

    const created = await this.prisma.family.create({
      data: {
        mahalluId: user.mahalluId,
        familyCode,
        houseName: dto.houseName.trim(),
        houseNameMl: dto.houseNameMl?.trim() || null,
        wardName: dto.wardName.trim(),
        addressLine: dto.addressLine.trim(),
        rationCategory: dto.rationCategory?.trim() || null,
        monthlyVari: dto.monthlyVari,
        status: dto.status ?? 'ACTIVE',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'FAMILY_CREATED',
        resourceType: 'Family',
        resourceId: created.id,
      },
    });

    return { ...created, monthlyVari: Number(created.monthlyVari) };
  }

  async updateFamily(user: AuthenticatedUser, familyId: string, dto: UpdateFamilyDto) {
    const existing = await this.prisma.family.findFirst({
      where: { id: familyId, mahalluId: user.mahalluId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Family not found.');
    }

    const nextCode = dto.familyCode ? dto.familyCode.trim().toUpperCase() : undefined;
    if (nextCode && nextCode !== existing.familyCode) {
      const duplicate = await this.prisma.family.findFirst({
        where: { mahalluId: user.mahalluId, familyCode: nextCode, id: { not: existing.id } },
      });
      if (duplicate) {
        throw new ConflictException(`Family code ${nextCode} already exists.`);
      }
    }

    const updated = await this.prisma.family.update({
      where: { id: existing.id },
      data: {
        ...(nextCode !== undefined ? { familyCode: nextCode } : {}),
        ...(dto.houseName !== undefined ? { houseName: dto.houseName.trim() } : {}),
        ...(dto.houseNameMl !== undefined ? { houseNameMl: dto.houseNameMl.trim() || null } : {}),
        ...(dto.wardName !== undefined ? { wardName: dto.wardName.trim() } : {}),
        ...(dto.addressLine !== undefined ? { addressLine: dto.addressLine.trim() } : {}),
        ...(dto.rationCategory !== undefined
          ? { rationCategory: dto.rationCategory.trim() || null }
          : {}),
        ...(dto.monthlyVari !== undefined ? { monthlyVari: dto.monthlyVari } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'FAMILY_UPDATED',
        resourceType: 'Family',
        resourceId: updated.id,
      },
    });

    return { ...updated, monthlyVari: Number(updated.monthlyVari) };
  }

  async deleteFamily(user: AuthenticatedUser, familyId: string) {
    const existing = await this.prisma.family.findFirst({
      where: { id: familyId, mahalluId: user.mahalluId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Family not found.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.family.update({
        where: { id: existing.id },
        data: { deletedAt: new Date(), status: 'INACTIVE' },
      });
      await tx.member.updateMany({
        where: { familyId: existing.id, mahalluId: user.mahalluId, deletedAt: null },
        data: { deletedAt: new Date() },
      });
      await tx.auditLog.create({
        data: {
          mahalluId: user.mahalluId,
          actorUserId: user.userId,
          action: 'FAMILY_ARCHIVED',
          resourceType: 'Family',
          resourceId: existing.id,
        },
      });
    });

    return { archived: true };
  }

  // -------------------- MEMBERS --------------------

  async getMembers(user: AuthenticatedUser) {
    return this.prisma.member.findMany({
      where: { mahalluId: user.mahalluId, deletedAt: null },
      include: {
        family: { select: { id: true, familyCode: true, houseName: true, wardName: true } },
        user: { select: { id: true, email: true, role: true } },
      },
      orderBy: [{ family: { familyCode: 'asc' } }, { isHead: 'desc' }, { fullName: 'asc' }],
    });
  }

  async createMember(user: AuthenticatedUser, dto: CreateMemberDto) {
    const family = await this.prisma.family.findFirst({
      where: { id: dto.familyId, mahalluId: user.mahalluId, deletedAt: null },
    });
    if (!family) {
      throw new NotFoundException('Selected family was not found.');
    }

    const normalizedEmail = dto.email?.trim().toLowerCase() || null;
    if (dto.portalPassword && !normalizedEmail) {
      throw new BadRequestException('Email is required when provisioning a portal login.');
    }
    if (dto.portalPassword && normalizedEmail) {
      const existingUser = await this.prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (existingUser) {
        throw new ConflictException(`User account with email ${normalizedEmail} already exists.`);
      }
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.isHead) {
        await tx.member.updateMany({
          where: { mahalluId: user.mahalluId, familyId: family.id, isHead: true },
          data: { isHead: false },
        });
      }

      const member = await tx.member.create({
        data: {
          mahalluId: user.mahalluId,
          familyId: family.id,
          fullName: dto.fullName.trim(),
          fullNameMl: dto.fullNameMl?.trim() || null,
          relationToHead: dto.relationToHead.trim(),
          phone: dto.phone?.trim() || null,
          email: normalizedEmail,
          gender: dto.gender.trim(),
          age: dto.age ?? null,
          occupation: dto.occupation?.trim() || null,
          bloodGroup: dto.bloodGroup?.trim() || null,
          isHead: dto.isHead ?? false,
        },
        include: {
          family: { select: { id: true, familyCode: true, houseName: true, wardName: true } },
        },
      });

      if (dto.portalPassword && normalizedEmail) {
        await tx.user.create({
          data: {
            mahalluId: user.mahalluId,
            email: normalizedEmail,
            phone: dto.phone?.trim() || null,
            fullName: dto.fullName.trim(),
            fullNameMl: dto.fullNameMl?.trim() || null,
            role: 'MEMBER',
            passwordHash: hashPassword(dto.portalPassword),
            memberId: member.id,
            isActive: true,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          mahalluId: user.mahalluId,
          actorUserId: user.userId,
          action: 'MEMBER_CREATED',
          resourceType: 'Member',
          resourceId: member.id,
        },
      });

      return member;
    });
  }

  async updateMember(user: AuthenticatedUser, memberId: string, dto: UpdateMemberDto) {
    const existing = await this.prisma.member.findFirst({
      where: { id: memberId, mahalluId: user.mahalluId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Member not found.');
    }

    let targetFamilyId = existing.familyId;
    if (dto.familyId && dto.familyId !== existing.familyId) {
      const targetFamily = await this.prisma.family.findFirst({
        where: { id: dto.familyId, mahalluId: user.mahalluId, deletedAt: null },
      });
      if (!targetFamily) {
        throw new NotFoundException('Target family not found.');
      }
      targetFamilyId = targetFamily.id;
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.isHead) {
        await tx.member.updateMany({
          where: {
            mahalluId: user.mahalluId,
            familyId: targetFamilyId,
            id: { not: existing.id },
            isHead: true,
          },
          data: { isHead: false },
        });
      }

      const updated = await tx.member.update({
        where: { id: existing.id },
        data: {
          familyId: targetFamilyId,
          ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
          ...(dto.fullNameMl !== undefined ? { fullNameMl: dto.fullNameMl.trim() || null } : {}),
          ...(dto.relationToHead !== undefined
            ? { relationToHead: dto.relationToHead.trim() }
            : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone.trim() || null } : {}),
          ...(dto.email !== undefined ? { email: dto.email.trim().toLowerCase() || null } : {}),
          ...(dto.gender !== undefined ? { gender: dto.gender.trim() } : {}),
          ...(dto.age !== undefined ? { age: dto.age } : {}),
          ...(dto.occupation !== undefined ? { occupation: dto.occupation.trim() || null } : {}),
          ...(dto.bloodGroup !== undefined ? { bloodGroup: dto.bloodGroup.trim() || null } : {}),
          ...(dto.isHead !== undefined ? { isHead: dto.isHead } : {}),
        },
        include: {
          family: { select: { id: true, familyCode: true, houseName: true, wardName: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          mahalluId: user.mahalluId,
          actorUserId: user.userId,
          action: 'MEMBER_UPDATED',
          resourceType: 'Member',
          resourceId: updated.id,
        },
      });

      return updated;
    });
  }

  async deleteMember(user: AuthenticatedUser, memberId: string) {
    const existing = await this.prisma.member.findFirst({
      where: { id: memberId, mahalluId: user.mahalluId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Member not found.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.member.update({
        where: { id: existing.id },
        data: { deletedAt: new Date(), isHead: false },
      });
      await tx.user.updateMany({
        where: { memberId: existing.id, mahalluId: user.mahalluId },
        data: { isActive: false },
      });
      await tx.auditLog.create({
        data: {
          mahalluId: user.mahalluId,
          actorUserId: user.userId,
          action: 'MEMBER_ARCHIVED',
          resourceType: 'Member',
          resourceId: existing.id,
        },
      });
    });

    return { archived: true };
  }

  // -------------------- CONTRIBUTIONS --------------------

  async getContributions(user: AuthenticatedUser) {
    const rows = await this.prisma.contribution.findMany({
      where: { mahalluId: user.mahalluId },
      include: {
        family: { select: { id: true, familyCode: true, houseName: true, wardName: true } },
      },
      orderBy: [{ dueDate: 'desc' }, { family: { familyCode: 'asc' } }],
    });
    return rows.map((row) => ({
      id: row.id,
      familyId: row.familyId,
      title: row.title,
      type: row.type,
      periodLabel: row.periodLabel,
      amount: Number(row.amount),
      paidAmount: Number(row.paidAmount),
      balance:
        row.status === 'EXEMPT' ? 0 : Math.max(0, Number(row.amount) - Number(row.paidAmount)),
      dueDate: row.dueDate,
      status: row.status,
      familyCode: row.family.familyCode,
      houseName: row.family.houseName,
      wardName: row.family.wardName,
    }));
  }

  async createContribution(user: AuthenticatedUser, dto: CreateContributionDto) {
    const family = await this.prisma.family.findFirst({
      where: { id: dto.familyId, mahalluId: user.mahalluId, deletedAt: null },
    });
    if (!family) {
      throw new NotFoundException('Family not found.');
    }

    const created = await this.prisma.contribution.create({
      data: {
        mahalluId: user.mahalluId,
        familyId: family.id,
        title: dto.title.trim(),
        type: dto.type,
        periodLabel: dto.periodLabel.trim(),
        amount: dto.amount,
        paidAmount: 0,
        dueDate: new Date(dto.dueDate),
        status: 'PENDING',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'CONTRIBUTION_CREATED',
        resourceType: 'Contribution',
        resourceId: created.id,
      },
    });

    return {
      ...created,
      amount: Number(created.amount),
      paidAmount: Number(created.paidAmount),
    };
  }

  async generateMonthlyContributions(
    user: AuthenticatedUser,
    dto: GenerateMonthlyContributionsDto,
  ) {
    const periodLabel = dto.periodLabel.trim();
    const title = dto.title?.trim() || `Monthly Mahallu Vari – ${periodLabel}`;
    const dueDate = new Date(dto.dueDate);

    const activeFamilies = await this.prisma.family.findMany({
      where: { mahalluId: user.mahalluId, deletedAt: null, status: 'ACTIVE' },
      select: { id: true, monthlyVari: true },
    });

    const existingForPeriod = await this.prisma.contribution.findMany({
      where: { mahalluId: user.mahalluId, type: 'MONTHLY_VARI', periodLabel },
      select: { familyId: true },
    });
    const existingSet = new Set(existingForPeriod.map((c) => c.familyId));

    const toCreate = activeFamilies.filter(
      (f) => !existingSet.has(f.id) && Number(f.monthlyVari) > 0,
    );

    if (toCreate.length > 0) {
      await this.prisma.contribution.createMany({
        data: toCreate.map((family) => ({
          mahalluId: user.mahalluId,
          familyId: family.id,
          title,
          type: 'MONTHLY_VARI',
          periodLabel,
          amount: family.monthlyVari,
          paidAmount: 0,
          dueDate,
          status: 'PENDING',
        })),
      });
    }

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'CONTRIBUTION_MONTHLY_BATCH',
        resourceType: 'Contribution',
        resourceId: periodLabel,
      },
    });

    return { createdCount: toCreate.length, skippedCount: activeFamilies.length - toCreate.length };
  }

  async updateContribution(
    user: AuthenticatedUser,
    contributionId: string,
    dto: UpdateContributionDto,
  ) {
    const existing = await this.prisma.contribution.findFirst({
      where: { id: contributionId, mahalluId: user.mahalluId },
    });
    if (!existing) {
      throw new NotFoundException('Contribution not found.');
    }

    const paidAmount = Number(existing.paidAmount);
    const nextAmount = dto.amount ?? Number(existing.amount);
    if (nextAmount < paidAmount) {
      throw new BadRequestException(
        `Assessed amount cannot be less than already paid amount (₹${paidAmount}).`,
      );
    }

    let nextStatus = dto.status ?? existing.status;
    if (dto.amount !== undefined && dto.status === undefined && existing.status !== 'EXEMPT') {
      nextStatus = paidAmount >= nextAmount ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'PENDING';
    }

    const updated = await this.prisma.contribution.update({
      where: { id: existing.id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.amount !== undefined ? { amount: dto.amount } : {}),
        ...(dto.dueDate !== undefined ? { dueDate: new Date(dto.dueDate) } : {}),
        status: nextStatus,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'CONTRIBUTION_UPDATED',
        resourceType: 'Contribution',
        resourceId: updated.id,
      },
    });

    return {
      ...updated,
      amount: Number(updated.amount),
      paidAmount: Number(updated.paidAmount),
    };
  }

  async deleteContribution(user: AuthenticatedUser, contributionId: string) {
    const existing = await this.prisma.contribution.findFirst({
      where: { id: contributionId, mahalluId: user.mahalluId },
      include: { _count: { select: { payments: true } } },
    });
    if (!existing) {
      throw new NotFoundException('Contribution not found.');
    }
    if (existing._count.payments > 0) {
      throw new BadRequestException(
        'Cannot delete a contribution that already has recorded payments.',
      );
    }

    await this.prisma.contribution.delete({ where: { id: existing.id } });
    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'CONTRIBUTION_DELETED',
        resourceType: 'Contribution',
        resourceId: existing.id,
      },
    });

    return { deleted: true };
  }

  // -------------------- PAYMENTS & RECEIPTS --------------------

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

  async recordPayment(user: AuthenticatedUser, dto: CreatePaymentDto) {
    const idempotencyKey = dto.idempotencyKey?.trim() || `adm-${randomBytes(8).toString('hex')}`;

    return this.prisma.$transaction(async (tx) => {
      const existingIdempotent = await tx.payment.findUnique({
        where: {
          mahalluId_idempotencyKey: {
            mahalluId: user.mahalluId,
            idempotencyKey,
          },
        },
        include: { receipt: true },
      });
      if (existingIdempotent) {
        return {
          paymentId: existingIdempotent.id,
          receiptNumber: existingIdempotent.receipt?.receiptNumber ?? null,
          amount: Number(existingIdempotent.amount),
        };
      }

      const contribution = await tx.contribution.findFirst({
        where: { id: dto.contributionId, mahalluId: user.mahalluId },
      });
      if (!contribution) {
        throw new NotFoundException('Contribution record not found.');
      }
      if (contribution.status === 'EXEMPT') {
        throw new BadRequestException('Exempt contributions cannot receive payments.');
      }

      const assessed = Number(contribution.amount);
      const alreadyPaid = Number(contribution.paidAmount);
      const remaining = Math.max(0, assessed - alreadyPaid);
      if (dto.amount > remaining) {
        throw new BadRequestException(
          `Payment amount (₹${dto.amount}) exceeds remaining balance (₹${remaining}).`,
        );
      }

      const year = new Date().getUTCFullYear();
      const receiptCount = await tx.receipt.count({ where: { mahalluId: user.mahalluId } });
      const sequence = String(receiptCount + 1).padStart(4, '0');
      const suffix = randomBytes(2).toString('hex').toUpperCase();
      const receiptNumber = `NM-REC-${year}-${sequence}-${suffix}`;

      const payment = await tx.payment.create({
        data: {
          mahalluId: user.mahalluId,
          contributionId: contribution.id,
          familyId: contribution.familyId,
          amount: dto.amount,
          method: dto.method,
          referenceNo: dto.referenceNo.trim(),
          idempotencyKey,
          status: 'COMPLETED',
        },
      });

      const receipt = await tx.receipt.create({
        data: {
          mahalluId: user.mahalluId,
          paymentId: payment.id,
          receiptNumber,
        },
      });

      const nextPaidAmount = alreadyPaid + dto.amount;
      const nextStatus = nextPaidAmount >= assessed ? 'PAID' : 'PARTIAL';

      await tx.contribution.update({
        where: { id: contribution.id },
        data: {
          paidAmount: nextPaidAmount,
          status: nextStatus,
        },
      });

      await tx.auditLog.create({
        data: {
          mahalluId: user.mahalluId,
          actorUserId: user.userId,
          action: 'PAYMENT_RECORDED',
          resourceType: 'Payment',
          resourceId: payment.id,
        },
      });

      return {
        paymentId: payment.id,
        receiptNumber: receipt.receiptNumber,
        amount: Number(payment.amount),
      };
    });
  }

  async reversePayment(user: AuthenticatedUser, paymentId: string) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findFirst({
        where: { id: paymentId, mahalluId: user.mahalluId },
        include: { contribution: true },
      });
      if (!payment) {
        throw new NotFoundException('Payment not found.');
      }
      if (payment.status === 'REVERSED') {
        throw new BadRequestException('Payment is already reversed.');
      }

      await tx.payment.update({
        where: { id: payment.id },
        data: { status: 'REVERSED' },
      });

      const assessed = Number(payment.contribution.amount);
      const nextPaid = Math.max(
        0,
        Number(payment.contribution.paidAmount) - Number(payment.amount),
      );
      const nextStatus =
        payment.contribution.status === 'EXEMPT'
          ? 'EXEMPT'
          : nextPaid >= assessed
            ? 'PAID'
            : nextPaid > 0
              ? 'PARTIAL'
              : 'PENDING';

      await tx.contribution.update({
        where: { id: payment.contributionId },
        data: {
          paidAmount: nextPaid,
          status: nextStatus,
        },
      });

      await tx.auditLog.create({
        data: {
          mahalluId: user.mahalluId,
          actorUserId: user.userId,
          action: 'PAYMENT_REVERSED',
          resourceType: 'Payment',
          resourceId: payment.id,
        },
      });

      return { reversed: true };
    });
  }

  // -------------------- SERVICE REQUESTS --------------------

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

  // -------------------- ANNOUNCEMENTS --------------------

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

  async updateAnnouncement(
    user: AuthenticatedUser,
    announcementId: string,
    dto: UpdateAnnouncementDto,
  ) {
    const existing = await this.prisma.announcement.findFirst({
      where: { id: announcementId, mahalluId: user.mahalluId },
    });
    if (!existing) {
      throw new NotFoundException('Announcement not found.');
    }

    const updated = await this.prisma.announcement.update({
      where: { id: existing.id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.titleMl !== undefined ? { titleMl: dto.titleMl.trim() || null } : {}),
        ...(dto.summary !== undefined ? { summary: dto.summary.trim() } : {}),
        ...(dto.body !== undefined ? { body: dto.body.trim() } : {}),
        ...(dto.category !== undefined ? { category: dto.category.trim() } : {}),
        ...(dto.isPublic !== undefined ? { isPublic: dto.isPublic } : {}),
        ...(dto.isPinned !== undefined ? { isPinned: dto.isPinned } : {}),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'ANNOUNCEMENT_UPDATED',
        resourceType: 'Announcement',
        resourceId: updated.id,
      },
    });

    return updated;
  }

  async deleteAnnouncement(user: AuthenticatedUser, announcementId: string) {
    const existing = await this.prisma.announcement.findFirst({
      where: { id: announcementId, mahalluId: user.mahalluId },
    });
    if (!existing) {
      throw new NotFoundException('Announcement not found.');
    }
    await this.prisma.announcement.delete({ where: { id: existing.id } });
    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'ANNOUNCEMENT_DELETED',
        resourceType: 'Announcement',
        resourceId: existing.id,
      },
    });
    return { deleted: true };
  }

  // -------------------- EVENTS --------------------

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

  async updateEvent(user: AuthenticatedUser, eventId: string, dto: UpdateEventDto) {
    const existing = await this.prisma.event.findFirst({
      where: { id: eventId, mahalluId: user.mahalluId },
    });
    if (!existing) {
      throw new NotFoundException('Event not found.');
    }

    const updated = await this.prisma.event.update({
      where: { id: existing.id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.titleMl !== undefined ? { titleMl: dto.titleMl.trim() || null } : {}),
        ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
        ...(dto.venue !== undefined ? { venue: dto.venue.trim() } : {}),
        ...(dto.startsAt !== undefined ? { startsAt: new Date(dto.startsAt) } : {}),
        ...(dto.endsAt !== undefined ? { endsAt: new Date(dto.endsAt) } : {}),
        ...(dto.isPublic !== undefined ? { isPublic: dto.isPublic } : {}),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'EVENT_UPDATED',
        resourceType: 'Event',
        resourceId: updated.id,
      },
    });

    return updated;
  }

  async deleteEvent(user: AuthenticatedUser, eventId: string) {
    const existing = await this.prisma.event.findFirst({
      where: { id: eventId, mahalluId: user.mahalluId },
    });
    if (!existing) {
      throw new NotFoundException('Event not found.');
    }
    await this.prisma.event.delete({ where: { id: existing.id } });
    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'EVENT_DELETED',
        resourceType: 'Event',
        resourceId: existing.id,
      },
    });
    return { deleted: true };
  }

  // -------------------- COMMITTEE --------------------

  async getCommittee(user: AuthenticatedUser) {
    return this.prisma.committeeMember.findMany({
      where: { mahalluId: user.mahalluId },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async createCommitteeMember(user: AuthenticatedUser, dto: CreateCommitteeMemberDto) {
    const created = await this.prisma.committeeMember.create({
      data: {
        mahalluId: user.mahalluId,
        name: dto.name.trim(),
        nameMl: dto.nameMl?.trim() || null,
        roleTitle: dto.roleTitle.trim(),
        roleTitleMl: dto.roleTitleMl?.trim() || null,
        termLabel: dto.termLabel.trim(),
        phonePublic: dto.phonePublic?.trim() || null,
        emailPublic: dto.emailPublic?.trim() || null,
        isPublic: dto.isPublic ?? true,
        sortOrder: dto.sortOrder ?? 10,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'COMMITTEE_MEMBER_CREATED',
        resourceType: 'CommitteeMember',
        resourceId: created.id,
      },
    });

    return created;
  }

  async updateCommitteeMember(
    user: AuthenticatedUser,
    committeeId: string,
    dto: UpdateCommitteeMemberDto,
  ) {
    const existing = await this.prisma.committeeMember.findFirst({
      where: { id: committeeId, mahalluId: user.mahalluId },
    });
    if (!existing) {
      throw new NotFoundException('Committee member not found.');
    }

    const updated = await this.prisma.committeeMember.update({
      where: { id: existing.id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.nameMl !== undefined ? { nameMl: dto.nameMl.trim() || null } : {}),
        ...(dto.roleTitle !== undefined ? { roleTitle: dto.roleTitle.trim() } : {}),
        ...(dto.roleTitleMl !== undefined ? { roleTitleMl: dto.roleTitleMl.trim() || null } : {}),
        ...(dto.termLabel !== undefined ? { termLabel: dto.termLabel.trim() } : {}),
        ...(dto.phonePublic !== undefined ? { phonePublic: dto.phonePublic.trim() || null } : {}),
        ...(dto.emailPublic !== undefined ? { emailPublic: dto.emailPublic.trim() || null } : {}),
        ...(dto.isPublic !== undefined ? { isPublic: dto.isPublic } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'COMMITTEE_MEMBER_UPDATED',
        resourceType: 'CommitteeMember',
        resourceId: updated.id,
      },
    });

    return updated;
  }

  async deleteCommitteeMember(user: AuthenticatedUser, committeeId: string) {
    const existing = await this.prisma.committeeMember.findFirst({
      where: { id: committeeId, mahalluId: user.mahalluId },
    });
    if (!existing) {
      throw new NotFoundException('Committee member not found.');
    }
    await this.prisma.committeeMember.delete({ where: { id: existing.id } });
    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'COMMITTEE_MEMBER_DELETED',
        resourceType: 'CommitteeMember',
        resourceId: existing.id,
      },
    });
    return { deleted: true };
  }

  // -------------------- REPORTS & SETTINGS --------------------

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

  async updateSettings(user: AuthenticatedUser, dto: UpdateMahalluSettingsDto) {
    const updated = await this.prisma.mahallu.update({
      where: { id: user.mahalluId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.nameMl !== undefined ? { nameMl: dto.nameMl.trim() } : {}),
        ...(dto.tagline !== undefined ? { tagline: dto.tagline.trim() } : {}),
        ...(dto.taglineMl !== undefined ? { taglineMl: dto.taglineMl.trim() } : {}),
        ...(dto.aboutSummary !== undefined ? { aboutSummary: dto.aboutSummary.trim() } : {}),
        ...(dto.aboutHistory !== undefined ? { aboutHistory: dto.aboutHistory.trim() } : {}),
        ...(dto.address !== undefined ? { address: dto.address.trim() } : {}),
        ...(dto.district !== undefined ? { district: dto.district.trim() } : {}),
        ...(dto.pincode !== undefined ? { pincode: dto.pincode.trim() } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone.trim() } : {}),
        ...(dto.email !== undefined ? { email: dto.email.trim() } : {}),
        ...(dto.officeHours !== undefined ? { officeHours: dto.officeHours.trim() } : {}),
        ...(dto.masjidName !== undefined ? { masjidName: dto.masjidName.trim() } : {}),
        ...(dto.khatheebName !== undefined ? { khatheebName: dto.khatheebName.trim() } : {}),
      },
      include: { prayerTiming: true },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'MAHALLU_SETTINGS_UPDATED',
        resourceType: 'Mahallu',
        resourceId: user.mahalluId,
      },
    });

    return updated;
  }

  async updatePrayerTimings(user: AuthenticatedUser, dto: UpdatePrayerTimingsDto) {
    const updated = await this.prisma.prayerTiming.upsert({
      where: { mahalluId: user.mahalluId },
      update: {
        ...(dto.fajrAdhan !== undefined ? { fajrAdhan: dto.fajrAdhan.trim() } : {}),
        ...(dto.fajrIqamah !== undefined ? { fajrIqamah: dto.fajrIqamah.trim() } : {}),
        ...(dto.dhuhrAdhan !== undefined ? { dhuhrAdhan: dto.dhuhrAdhan.trim() } : {}),
        ...(dto.dhuhrIqamah !== undefined ? { dhuhrIqamah: dto.dhuhrIqamah.trim() } : {}),
        ...(dto.asrAdhan !== undefined ? { asrAdhan: dto.asrAdhan.trim() } : {}),
        ...(dto.asrIqamah !== undefined ? { asrIqamah: dto.asrIqamah.trim() } : {}),
        ...(dto.maghribAdhan !== undefined ? { maghribAdhan: dto.maghribAdhan.trim() } : {}),
        ...(dto.maghribIqamah !== undefined ? { maghribIqamah: dto.maghribIqamah.trim() } : {}),
        ...(dto.ishaAdhan !== undefined ? { ishaAdhan: dto.ishaAdhan.trim() } : {}),
        ...(dto.ishaIqamah !== undefined ? { ishaIqamah: dto.ishaIqamah.trim() } : {}),
        ...(dto.jumuahKhutbah !== undefined ? { jumuahKhutbah: dto.jumuahKhutbah.trim() } : {}),
        ...(dto.jumuahIqamah !== undefined ? { jumuahIqamah: dto.jumuahIqamah.trim() } : {}),
        ...(dto.effectiveLabel !== undefined ? { effectiveLabel: dto.effectiveLabel.trim() } : {}),
      },
      create: {
        mahalluId: user.mahalluId,
        fajrAdhan: dto.fajrAdhan?.trim() || '05:05 AM',
        fajrIqamah: dto.fajrIqamah?.trim() || '05:25 AM',
        dhuhrAdhan: dto.dhuhrAdhan?.trim() || '12:25 PM',
        dhuhrIqamah: dto.dhuhrIqamah?.trim() || '12:45 PM',
        asrAdhan: dto.asrAdhan?.trim() || '03:50 PM',
        asrIqamah: dto.asrIqamah?.trim() || '04:05 PM',
        maghribAdhan: dto.maghribAdhan?.trim() || '06:12 PM',
        maghribIqamah: dto.maghribIqamah?.trim() || '06:17 PM',
        ishaAdhan: dto.ishaAdhan?.trim() || '07:32 PM',
        ishaIqamah: dto.ishaIqamah?.trim() || '07:50 PM',
        jumuahKhutbah: dto.jumuahKhutbah?.trim() || '12:30 PM',
        jumuahIqamah: dto.jumuahIqamah?.trim() || '01:05 PM',
        effectiveLabel: dto.effectiveLabel?.trim() || 'Standard Timetable',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.userId,
        action: 'PRAYER_TIMINGS_UPDATED',
        resourceType: 'PrayerTiming',
        resourceId: updated.id,
      },
    });

    return updated;
  }
}
