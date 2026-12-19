import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { UserRole } from '@prisma/client';
import {
  parseDurationSeconds,
  sha256,
  signJwt,
  verifyJwt,
  verifyPassword,
} from '../common/security/crypto.util';
import { PrismaService } from '../prisma/prisma.service';
import type { AccessTokenPayload, AuthenticatedUser, RefreshTokenPayload } from './auth.types';

export interface AuthSessionResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  user: AuthenticatedUser & {
    mahalluName: string;
    mahalluNameMl: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private getSecrets(): {
    accessSecret: string;
    refreshSecret: string;
    accessTtlSeconds: number;
    refreshTtlSeconds: number;
  } {
    const accessSecret = this.configService.get<string>('JWT_ACCESS_SECRET');
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (!accessSecret || !refreshSecret) {
      throw new Error('JWT secrets are not configured.');
    }
    return {
      accessSecret,
      refreshSecret,
      accessTtlSeconds: parseDurationSeconds(this.configService.get<string>('JWT_ACCESS_TTL'), 900),
      refreshTtlSeconds: parseDurationSeconds(
        this.configService.get<string>('JWT_REFRESH_TTL'),
        604800,
      ),
    };
  }

  private async issueSession(user: {
    id: string;
    mahalluId: string;
    role: UserRole;
    email: string;
    fullName: string;
    fullNameMl: string | null;
    member: { id: string; familyId: string } | null;
    mahallu: { name: string; nameMl: string };
  }): Promise<AuthSessionResponse> {
    const { accessSecret, refreshSecret, accessTtlSeconds, refreshTtlSeconds } = this.getSecrets();

    const accessToken = signJwt<Omit<AccessTokenPayload, 'iat' | 'exp' | 'jti'>>(
      {
        sub: user.id,
        type: 'access',
        mahalluId: user.mahalluId,
        role: user.role,
        email: user.email,
      },
      accessSecret,
      accessTtlSeconds,
    );

    const refreshToken = signJwt<Omit<RefreshTokenPayload, 'iat' | 'exp' | 'jti'>>(
      {
        sub: user.id,
        type: 'refresh',
        mahalluId: user.mahalluId,
      },
      refreshSecret,
      refreshTtlSeconds,
    );

    const expiresAt = new Date(Date.now() + refreshTtlSeconds * 1000);
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(refreshToken),
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresInSeconds: accessTtlSeconds,
      user: {
        userId: user.id,
        mahalluId: user.mahalluId,
        role: user.role,
        email: user.email,
        fullName: user.fullName,
        fullNameMl: user.fullNameMl,
        memberId: user.member?.id ?? null,
        familyId: user.member?.familyId ?? null,
        mahalluName: user.mahallu.name,
        mahalluNameMl: user.mahallu.nameMl,
      },
    };
  }

  async login(email: string, password: string): Promise<AuthSessionResponse> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        member: { select: { id: true, familyId: true } },
        mahallu: { select: { name: true, nameMl: true, isActive: true } },
      },
    });

    if (
      !user ||
      !user.isActive ||
      user.deletedAt !== null ||
      !user.mahallu.isActive ||
      !verifyPassword(password, user.passwordHash)
    ) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    await this.prisma.auditLog.create({
      data: {
        mahalluId: user.mahalluId,
        actorUserId: user.id,
        action: 'AUTH_LOGIN',
        resourceType: 'User',
        resourceId: user.id,
      },
    });

    return this.issueSession(user);
  }

  async refresh(refreshToken: string): Promise<AuthSessionResponse> {
    const { refreshSecret } = this.getSecrets();
    const payload = verifyJwt<RefreshTokenPayload>(refreshToken, refreshSecret);
    if (!payload || payload.type !== 'refresh' || !payload.sub) {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const tokenHash = sha256(refreshToken);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            member: { select: { id: true, familyId: true } },
            mahallu: { select: { name: true, nameMl: true, isActive: true } },
          },
        },
      },
    });

    if (
      !existing ||
      existing.revokedAt !== null ||
      existing.expiresAt <= new Date() ||
      !existing.user.isActive ||
      existing.user.deletedAt !== null ||
      !existing.user.mahallu.isActive
    ) {
      throw new UnauthorizedException('Refresh session is no longer valid.');
    }

    await this.prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });

    return this.issueSession(existing.user);
  }

  async logout(refreshToken: string | undefined): Promise<{ revoked: boolean }> {
    if (!refreshToken) {
      return { revoked: false };
    }
    const tokenHash = sha256(refreshToken);
    const result = await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { revoked: result.count > 0 };
  }

  async getMe(userId: string, mahalluId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, mahalluId, isActive: true, deletedAt: null },
      include: {
        member: { select: { id: true, familyId: true } },
        mahallu: { select: { name: true, nameMl: true } },
      },
    });
    if (!user) {
      throw new UnauthorizedException('Account not found.');
    }
    return {
      userId: user.id,
      mahalluId: user.mahalluId,
      role: user.role,
      email: user.email,
      fullName: user.fullName,
      fullNameMl: user.fullNameMl,
      memberId: user.member?.id ?? null,
      familyId: user.member?.familyId ?? null,
      mahalluName: user.mahallu.name,
      mahalluNameMl: user.mahallu.nameMl,
    };
  }
}
