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
  status: 'ACTIVE' | 'INACTIVE';
  memberCount: number;
  headName: string;
  headPhone: string | null;
}

export interface AdminMemberItem {
  id: string;
  familyId: string;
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
  family: {
    id: string;
    familyCode: string;
    houseName: string;
    wardName: string;
  };
  user?: {
    id: string;
    email: string;
    role: string;
  } | null;
}

export interface AdminContributionItem {
  id: string;
  familyId: string;
  title: string;
  type: string;
  periodLabel: string;
  amount: number;
  paidAmount: number;
  balance: number;
  dueDate: string;
  status: 'PENDING' | 'PARTIAL' | 'PAID' | 'EXEMPT';
  familyCode: string;
  houseName: string;
  wardName: string;
}

export interface AdminPaymentItem {
  id: string;
  amount: number;
  method: string;
  referenceNo: string;
  status: 'COMPLETED' | 'REVERSED';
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
  primaryColor: string;
  prayerTiming: PrayerTiming | null;
}

export async function getAdminOverview(): Promise<AdminOverviewResponse> {
  const response = await http.get<{ data: AdminOverviewResponse }>('/admin/overview');
  return response.data.data;
}

// Families
export async function getAdminFamilies(): Promise<AdminFamilyItem[]> {
  const response = await http.get<{ data: AdminFamilyItem[] }>('/admin/families');
  return response.data.data;
}

export async function createAdminFamily(payload: {
  familyCode: string;
  houseName: string;
  houseNameMl?: string;
  wardName: string;
  addressLine: string;
  rationCategory?: string;
  monthlyVari: number;
  status?: 'ACTIVE' | 'INACTIVE';
}): Promise<AdminFamilyItem> {
  const response = await http.post<{ data: AdminFamilyItem }>('/admin/families', payload);
  return response.data.data;
}

export async function updateAdminFamily(
  id: string,
  payload: Partial<{
    familyCode: string;
    houseName: string;
    houseNameMl: string;
    wardName: string;
    addressLine: string;
    rationCategory: string;
    monthlyVari: number;
    status: 'ACTIVE' | 'INACTIVE';
  }>,
): Promise<AdminFamilyItem> {
  const response = await http.patch<{ data: AdminFamilyItem }>(`/admin/families/${id}`, payload);
  return response.data.data;
}

export async function deleteAdminFamily(id: string): Promise<void> {
  await http.delete(`/admin/families/${id}`);
}

// Members
export async function getAdminMembers(): Promise<AdminMemberItem[]> {
  const response = await http.get<{ data: AdminMemberItem[] }>('/admin/members');
  return response.data.data;
}

export async function createAdminMember(payload: {
  familyId: string;
  fullName: string;
  fullNameMl?: string;
  relationToHead: string;
  phone?: string;
  email?: string;
  gender: string;
  age?: number;
  occupation?: string;
  bloodGroup?: string;
  isHead?: boolean;
  portalPassword?: string;
}): Promise<AdminMemberItem> {
  const response = await http.post<{ data: AdminMemberItem }>('/admin/members', payload);
  return response.data.data;
}

export async function updateAdminMember(
  id: string,
  payload: Partial<{
    familyId: string;
    fullName: string;
    fullNameMl: string;
    relationToHead: string;
    phone: string;
    email: string;
    gender: string;
    age: number;
    occupation: string;
    bloodGroup: string;
    isHead: boolean;
  }>,
): Promise<AdminMemberItem> {
  const response = await http.patch<{ data: AdminMemberItem }>(`/admin/members/${id}`, payload);
  return response.data.data;
}

export async function deleteAdminMember(id: string): Promise<void> {
  await http.delete(`/admin/members/${id}`);
}

// Contributions
export async function getAdminContributions(): Promise<AdminContributionItem[]> {
  const response = await http.get<{ data: AdminContributionItem[] }>('/admin/contributions');
  return response.data.data;
}

export async function createAdminContribution(payload: {
  familyId: string;
  title: string;
  type: string;
  periodLabel: string;
  amount: number;
  dueDate: string;
}): Promise<void> {
  await http.post('/admin/contributions', payload);
}

export async function generateMonthlyVariContributions(payload: {
  periodLabel: string;
  dueDate: string;
  title?: string;
}): Promise<{ createdCount: number; skippedCount: number }> {
  const response = await http.post<{ data: { createdCount: number; skippedCount: number } }>(
    '/admin/contributions/generate-monthly',
    payload,
  );
  return response.data.data;
}

export async function updateAdminContribution(
  id: string,
  payload: Partial<{
    title: string;
    amount: number;
    dueDate: string;
    status: 'PENDING' | 'PARTIAL' | 'PAID' | 'EXEMPT';
  }>,
): Promise<void> {
  await http.patch(`/admin/contributions/${id}`, payload);
}

export async function deleteAdminContribution(id: string): Promise<void> {
  await http.delete(`/admin/contributions/${id}`);
}

// Payments
export async function getAdminPayments(): Promise<AdminPaymentItem[]> {
  const response = await http.get<{ data: AdminPaymentItem[] }>('/admin/payments');
  return response.data.data;
}

export async function recordAdminPayment(payload: {
  contributionId: string;
  amount: number;
  method: string;
  referenceNo: string;
  idempotencyKey?: string;
}): Promise<{ paymentId: string; receiptNumber: string | null; amount: number }> {
  const response = await http.post<{
    data: { paymentId: string; receiptNumber: string | null; amount: number };
  }>('/admin/payments', payload);
  return response.data.data;
}

export async function reverseAdminPayment(id: string): Promise<void> {
  await http.post(`/admin/payments/${id}/reverse`);
}

// Requests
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

// Announcements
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

export async function updateAdminAnnouncement(
  id: string,
  payload: Partial<{
    title: string;
    titleMl: string;
    summary: string;
    body: string;
    category: string;
    isPublic: boolean;
    isPinned: boolean;
  }>,
): Promise<AdminAnnouncementItem> {
  const response = await http.patch<{ data: AdminAnnouncementItem }>(
    `/admin/announcements/${id}`,
    payload,
  );
  return response.data.data;
}

export async function deleteAdminAnnouncement(id: string): Promise<void> {
  await http.delete(`/admin/announcements/${id}`);
}

// Events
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

export async function updateAdminEvent(
  id: string,
  payload: Partial<{
    title: string;
    titleMl: string;
    description: string;
    venue: string;
    startsAt: string;
    endsAt: string;
    isPublic: boolean;
  }>,
): Promise<AdminEventItem> {
  const response = await http.patch<{ data: AdminEventItem }>(`/admin/events/${id}`, payload);
  return response.data.data;
}

export async function deleteAdminEvent(id: string): Promise<void> {
  await http.delete(`/admin/events/${id}`);
}

// Committee
export async function getAdminCommittee(): Promise<AdminCommitteeItem[]> {
  const response = await http.get<{ data: AdminCommitteeItem[] }>('/admin/committee');
  return response.data.data;
}

export async function createAdminCommitteeMember(payload: {
  name: string;
  nameMl?: string;
  roleTitle: string;
  roleTitleMl?: string;
  termLabel: string;
  phonePublic?: string;
  emailPublic?: string;
  isPublic?: boolean;
  sortOrder?: number;
}): Promise<AdminCommitteeItem> {
  const response = await http.post<{ data: AdminCommitteeItem }>('/admin/committee', payload);
  return response.data.data;
}

export async function updateAdminCommitteeMember(
  id: string,
  payload: Partial<{
    name: string;
    nameMl: string;
    roleTitle: string;
    roleTitleMl: string;
    termLabel: string;
    phonePublic: string;
    emailPublic: string;
    isPublic: boolean;
    sortOrder: number;
  }>,
): Promise<AdminCommitteeItem> {
  const response = await http.patch<{ data: AdminCommitteeItem }>(
    `/admin/committee/${id}`,
    payload,
  );
  return response.data.data;
}

export async function deleteAdminCommitteeMember(id: string): Promise<void> {
  await http.delete(`/admin/committee/${id}`);
}

// Reports & Settings
export async function getAdminReports(): Promise<AdminReportsResponse> {
  const response = await http.get<{ data: AdminReportsResponse }>('/admin/reports');
  return response.data.data;
}

export async function getAdminSettings(): Promise<AdminSettingsResponse> {
  const response = await http.get<{ data: AdminSettingsResponse }>('/admin/settings');
  return response.data.data;
}

export async function updateAdminSettings(
  payload: Partial<Omit<AdminSettingsResponse, 'id' | 'slug' | 'primaryColor' | 'prayerTiming'>>,
): Promise<AdminSettingsResponse> {
  const response = await http.patch<{ data: AdminSettingsResponse }>('/admin/settings', payload);
  return response.data.data;
}

export async function updateAdminPrayerTimings(
  payload: Partial<Omit<PrayerTiming, 'id' | 'updatedAt'>>,
): Promise<PrayerTiming> {
  const response = await http.patch<{ data: PrayerTiming }>(
    '/admin/settings/prayer-timings',
    payload,
  );
  return response.data.data;
}
