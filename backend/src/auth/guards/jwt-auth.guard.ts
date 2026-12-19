import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { verifyJwt } from '../../common/security/crypto.util';
import { PrismaService } from '../../prisma/prisma.service';
import type { AccessTokenPayload, AuthenticatedUser } from '../auth.types';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Authentication required.');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    const secret = this.configService.get<string>('JWT_ACCESS_SECRET');
    if (!secret) {
      throw new UnauthorizedException('Authentication configuration error.');
    }

    const payload = verifyJwt<AccessTokenPayload>(token, secret);
    if (!payload || payload.type !== 'access' || !payload.sub) {
      throw new UnauthorizedException('Invalid or expired session token.');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        id: payload.sub,
        mahalluId: payload.mahalluId,
        isActive: true,
        deletedAt: null,
      },
      include: {
        member: {
          select: {
            id: true,
            familyId: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid or inactive account.');
    }

    request.user = {
      userId: user.id,
      mahalluId: user.mahalluId,
      role: user.role,
      email: user.email,
      fullName: user.fullName,
      fullNameMl: user.fullNameMl,
      memberId: user.member?.id ?? null,
      familyId: user.member?.familyId ?? null,
    };

    return true;
  }
}
