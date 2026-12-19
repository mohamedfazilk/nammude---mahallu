export type UserRole = 'MEMBER' | 'ADMIN' | 'SUPER_ADMIN';

export interface HealthStatus {
  status: 'ok';
  database: 'connected';
  timestamp: string;
}

export interface AuthUser {
  userId: string;
  mahalluId: string;
  role: UserRole;
  email: string;
  fullName: string;
  fullNameMl: string | null;
  memberId: string | null;
  familyId: string | null;
  mahalluName: string;
  mahalluNameMl: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  user: AuthUser;
}

export interface PrayerTiming {
  id: string;
  fajrAdhan: string;
  fajrIqamah: string;
  dhuhrAdhan: string;
  dhuhrIqamah: string;
  asrAdhan: string;
  asrIqamah: string;
  maghribAdhan: string;
  maghribIqamah: string;
  ishaAdhan: string;
  ishaIqamah: string;
  jumuahKhutbah: string;
  jumuahIqamah: string;
  effectiveLabel: string;
  updatedAt: string;
}

export interface MahalluPublicInfo {
  id: string;
  slug: string;
  name: string;
  nameMl: string;
  registrationNumber: string;
  tagline: string;
  taglineMl: string;
  aboutSummary: string;
  aboutHistory: string;
  address: string;
  district: string;
  pincode: string;
  phone: string;
  email: string;
  officeHours: string;
  masjidName: string;
  khatheebName: string;
}

export interface PublicOverviewResponse {
  mahallu: MahalluPublicInfo;
  prayerTiming: PrayerTiming | null;
  publicStats: {
    committeeMembers: number;
    publicAnnouncements: number;
    upcomingEvents: number;
  };
}

export interface PublicCommitteeMember {
  id: string;
  name: string;
  nameMl: string | null;
  roleTitle: string;
  roleTitleMl: string | null;
  termLabel: string;
  phonePublic: string | null;
  emailPublic: string | null;
}

export interface PublicAnnouncement {
  id: string;
  title: string;
  titleMl: string | null;
  summary: string;
  body: string;
  category: string;
  isPinned: boolean;
  publishedAt: string;
}

export interface PublicEvent {
  id: string;
  title: string;
  titleMl: string | null;
  description: string;
  venue: string;
  startsAt: string;
  endsAt: string;
  publishedAt: string;
}

export interface FamilyMemberRecord {
  id: string;
  fullName: string;
  fullNameMl: string | null;
  relationToHead: string;
  phone: string | null;
  email: string | null;
  gender: string;
  age: number | null;
  occupation: string | null;
  bloodGroup: string | null;
  isHead: boolean;
}

export interface MemberContribution {
  id: string;
  title: string;
  type: string;
  periodLabel: string;
  amount: number;
  paidAmount: number;
  balance: number;
  dueDate: string;
  status: 'PENDING' | 'PARTIAL' | 'PAID' | 'EXEMPT';
}

export interface MemberReceipt {
  id: string;
  receiptNumber: string;
  issuedAt: string;
  amount: number;
  method: string;
  referenceNo: string;
  status: string;
  paidAt: string;
  contributionTitle: string;
  contributionType: string;
  periodLabel: string;
  familyCode: string;
  houseName: string;
}

export type ServiceRequestStatus =
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'COMPLETED'
  | 'REJECTED';

export interface ServiceRequestItem {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: ServiceRequestStatus;
  assignedTo: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
}
