import type { PrayerTiming, ServiceRequestStatus } from '../types/api';
import { http } from './http';

export interface AdminOverviewResponse {
  metrics: {
    familiesCount: number;
    membersCount: number;
    totalAssessed: number;
    totalCollected: number;
    pendingArrears: number;
    openRequestsCount: number;
  };
  recentRequests: Array<{
    id: string;
    category: string;
    subject: string;
    status: ServiceRequestStatus;
    createdAt: string;
    familyCode: string;
    houseName: string;
  }>;
  recentPayments: Array<{
    id: string;
    amount: number;
    method: string;
    status: string;
    paidAt: string;
    familyCode: string;
    houseName: string;
    contributionTitle: string;
    receiptNumber: string | null;
  }>;
}

export interface AdminFamilyItem {
  id: string;
  familyCode: string;
  houseName: string;
  houseNameMl: string | null;
  wardName: string;
  addressLine: string;
  rationCategory: string | null;
  monthlyVari: number;
  status: string;
  memberCount: number;
  headName: string;
  headPhone: string | null;
}

export interface AdminMemberItem {
  id: string;
  fullName: string;
  fullNameMl: string | null;
  relationToHead: string;
  phone: string | null;
  gender: string;
  age: number | null;
  occupation: string | null;
  bloodGroup: string | null;
  isHead: boolean;
  family: {
    familyCode: string;
    houseName: string;
    wardName: string;
  };
}

export interface AdminContributionItem {
  id: string;
  title: string;
  type: string;
  periodLabel: string;
  amount: number;
  paidAmount: number;
  balance: number;
  dueDate: string;
  status: string;
  familyCode: string;
  houseName: string;
  wardName: string;
}

export interface AdminPaymentItem {
  id: string;
  amount: number;
  method: string;
  referenceNo: string;
  status: string;
  paidAt: string;
  familyCode: string;
  houseName: string;
  contributionTitle: string;
  contributionType: string;
  receiptNumber: string | null;
}

export interface AdminRequestItem {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: ServiceRequestStatus;
  assignedTo: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
  familyCode: string;
  houseName: string;
  wardName: string;
  requesterName: string;
}

export interface AdminAnnouncementItem {
  id: string;
  title: string;
  titleMl: string | null;
  summary: string;
  body: string;
  category: string;
  isPublic: boolean;
  isPinned: boolean;
  publishedAt: string;
}

export interface AdminEventItem {
  id: string;
  title: string;
  titleMl: string | null;
  description: string;
  venue: string;
  startsAt: string;
  endsAt: string;
  isPublic: boolean;
  publishedAt: string;
}

export interface AdminCommitteeItem {
  id: string;
  name: string;
  nameMl: string | null;
  roleTitle: string;
  roleTitleMl: string | null;
  termLabel: string;
  phonePublic: string | null;
  emailPublic: string | null;
  isPublic: boolean;
  sortOrder: number;
}

export interface AdminReportsResponse {
  byContributionType: Record<string, { assessed: number; collected: number; count: number }>;
  byPaymentMethod: Record<string, { total: number; count: number }>;
  byRequestStatus: Record<string, number>;
  byWard: Record<string, number>;
}

export interface AdminSettingsResponse {
  id: string;
  slug: string;
  name: string;
  nameMl: string;
  registrationNumber: string;
  tagline: string;
  address: string;
  district: string;
  pincode: string;
  phone: string;
  email: string;
  officeHours: string;
  masjidName: string;
  khatheebName: string;
  primaryColor: string;
  prayerTiming: PrayerTiming | null;
}

export async function getAdminOverview(): Promise<AdminOverviewResponse> {
  const response = await http.get<{ data: AdminOverviewResponse }>('/admin/overview');
  return response.data.data;
}

export async function getAdminFamilies(): Promise<AdminFamilyItem[]> {
  const response = await http.get<{ data: AdminFamilyItem[] }>('/admin/families');
  return response.data.data;
}

export async function getAdminMembers(): Promise<AdminMemberItem[]> {
  const response = await http.get<{ data: AdminMemberItem[] }>('/admin/members');
  return response.data.data;
}

export async function getAdminContributions(): Promise<AdminContributionItem[]> {
  const response = await http.get<{ data: AdminContributionItem[] }>('/admin/contributions');
  return response.data.data;
}

export async function getAdminPayments(): Promise<AdminPaymentItem[]> {
  const response = await http.get<{ data: AdminPaymentItem[] }>('/admin/payments');
  return response.data.data;
}

export async function getAdminRequests(): Promise<AdminRequestItem[]> {
  const response = await http.get<{ data: AdminRequestItem[] }>('/admin/requests');
  return response.data.data;
}

export async function updateAdminRequestStatus(
  id: string,
  payload: { status: ServiceRequestStatus; resolutionNote?: string },
): Promise<void> {
  await http.patch(`/admin/requests/${id}`, payload);
}

export async function getAdminAnnouncements(): Promise<AdminAnnouncementItem[]> {
  const response = await http.get<{ data: AdminAnnouncementItem[] }>('/admin/announcements');
  return response.data.data;
}

export async function createAdminAnnouncement(payload: {
  title: string;
  titleMl?: string;
  summary: string;
  body: string;
  category: string;
  isPublic: boolean;
  isPinned?: boolean;
}): Promise<AdminAnnouncementItem> {
  const response = await http.post<{ data: AdminAnnouncementItem }>('/admin/announcements', payload);
  return response.data.data;
}

export async function getAdminEvents(): Promise<AdminEventItem[]> {
  const response = await http.get<{ data: AdminEventItem[] }>('/admin/events');
  return response.data.data;
}

export async function createAdminEvent(payload: {
  title: string;
  titleMl?: string;
  description: string;
  venue: string;
  startsAt: string;
  endsAt: string;
  isPublic: boolean;
}): Promise<AdminEventItem> {
  const response = await http.post<{ data: AdminEventItem }>('/admin/events', payload);
  return response.data.data;
}

export async function getAdminCommittee(): Promise<AdminCommitteeItem[]> {
  const response = await http.get<{ data: AdminCommitteeItem[] }>('/admin/committee');
  return response.data.data;
}

export async function getAdminReports(): Promise<AdminReportsResponse> {
  const response = await http.get<{ data: AdminReportsResponse }>('/admin/reports');
  return response.data.data;
}

export async function getAdminSettings(): Promise<AdminSettingsResponse> {
  const response = await http.get<{ data: AdminSettingsResponse }>('/admin/settings');
  return response.data.data;
}
