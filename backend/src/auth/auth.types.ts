import type { UserRole } from '@prisma/client';
import type { JwtBasePayload } from '../common/security/crypto.util';

export interface AuthenticatedUser {
  userId: string;
  mahalluId: string;
  role: UserRole;
  email: string;
  fullName: string;
  fullNameMl: string | null;
  memberId: string | null;
  familyId: string | null;
}

export interface AccessTokenPayload extends JwtBasePayload {
  type: 'access';
  mahalluId: string;
  role: UserRole;
  email: string;
}

export interface RefreshTokenPayload extends JwtBasePayload {
  type: 'refresh';
  mahalluId: string;
}
