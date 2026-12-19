import type {
  PublicAnnouncement,
  PublicCommitteeMember,
  PublicEvent,
  PublicOverviewResponse,
} from '../types/api';
import { http } from './http';

export async function getPublicMahallu(): Promise<PublicOverviewResponse> {
  const response = await http.get<{ data: PublicOverviewResponse }>('/public/mahallu');
  return response.data.data;
}

export async function getPublicCommittee(): Promise<PublicCommitteeMember[]> {
  const response = await http.get<{ data: PublicCommitteeMember[] }>('/public/committee');
  return response.data.data;
}

export async function getPublicAnnouncements(): Promise<PublicAnnouncement[]> {
  const response = await http.get<{ data: PublicAnnouncement[] }>('/public/announcements');
  return response.data.data;
}

export async function getPublicEvents(): Promise<PublicEvent[]> {
  const response = await http.get<{ data: PublicEvent[] }>('/public/events');
  return response.data.data;
}

export interface ContactInquiryPayload {
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
}

export async function submitContactInquiry(
  payload: ContactInquiryPayload,
): Promise<{ referenceId: string; createdAt: string }> {
  const response = await http.post<{ data: { referenceId: string; createdAt: string } }>(
    '/public/contact',
    payload,
  );
  return response.data.data;
}
