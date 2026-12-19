import type {
  FamilyMemberRecord,
  MemberContribution,
  MemberReceipt,
  ServiceRequestItem,
} from '../types/api';
import { http } from './http';

export interface MemberOverviewResponse {
  family: {
    id: string;
    familyCode: string;
    houseName: string;
    wardName: string;
    status: string;
    memberCount: number;
  };
  summary: {
    pendingBalance: number;
    totalPaid: number;
    openRequests: number;
    receiptCount: number;
  };
  recentReceipts: Array<{
    id: string;
    receiptNumber: string;
    issuedAt: string;
    amount: number;
    method: string;
    contributionTitle: string;
  }>;
  recentRequests: ServiceRequestItem[];
  announcements: Array<{
    id: string;
    title: string;
    titleMl: string | null;
    summary: string;
    category: string;
    isPublic: boolean;
    publishedAt: string;
  }>;
}

export interface MemberFamilyResponse {
  id: string;
  familyCode: string;
  houseName: string;
  houseNameMl: string | null;
  wardName: string;
  addressLine: string;
  rationCategory: string | null;
  monthlyVari: number;
  status: string;
  members: FamilyMemberRecord[];
}

export interface MemberProfileResponse {
  userId: string;
  email: string;
  phone: string | null;
  fullName: string;
  fullNameMl: string | null;
  role: string;
  mahallu: {
    name: string;
    nameMl: string;
    registrationNumber: string;
  };
  member: {
    id: string;
    relationToHead: string;
    phone: string | null;
    occupation: string | null;
    bloodGroup: string | null;
    gender: string;
    age: number | null;
    family: {
      familyCode: string;
      houseName: string;
      wardName: string;
      addressLine: string;
    };
  } | null;
}

export async function getMemberOverview(): Promise<MemberOverviewResponse> {
  const response = await http.get<{ data: MemberOverviewResponse }>('/member/overview');
  return response.data.data;
}

export async function getMemberFamily(): Promise<MemberFamilyResponse> {
  const response = await http.get<{ data: MemberFamilyResponse }>('/member/family');
  return response.data.data;
}

export async function getMemberContributions(): Promise<MemberContribution[]> {
  const response = await http.get<{ data: MemberContribution[] }>('/member/contributions');
  return response.data.data;
}

export async function getMemberReceipts(): Promise<MemberReceipt[]> {
  const response = await http.get<{ data: MemberReceipt[] }>('/member/receipts');
  return response.data.data;
}

export async function getMemberRequests(): Promise<ServiceRequestItem[]> {
  const response = await http.get<{ data: ServiceRequestItem[] }>('/member/requests');
  return response.data.data;
}

export async function createMemberRequest(payload: {
  category: string;
  subject: string;
  description: string;
}): Promise<ServiceRequestItem> {
  const response = await http.post<{ data: ServiceRequestItem }>('/member/requests', payload);
  return response.data.data;
}

export async function getMemberProfile(): Promise<MemberProfileResponse> {
  const response = await http.get<{ data: MemberProfileResponse }>('/member/profile');
  return response.data.data;
}

export async function updateMemberProfile(payload: {
  phone?: string;
  occupation?: string;
  bloodGroup?: string;
}): Promise<MemberProfileResponse> {
  const response = await http.patch<{ data: MemberProfileResponse }>('/member/profile', payload);
  return response.data.data;
}
