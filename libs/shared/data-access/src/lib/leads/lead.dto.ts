import { BookingStatus, Lead, LeadSource, LeadStatus } from '@cleaners/models';
import { components } from '../../generated/api-types';

export type LeadDto = components['schemas']['LeadDto'];

const SOURCE_MAP: Record<string, LeadSource> = {
  LandingPage: 'landingPage',
  AdSite: 'adSite',
  Form: 'form',
  ClientPortal: 'clientPortal',
};

const BACKEND_SOURCE_MAP: Record<LeadSource, string> = {
  landingPage: 'LandingPage',
  adSite: 'AdSite',
  form: 'Form',
  clientPortal: 'ClientPortal',
};

const STATUS_MAP: Record<string, LeadStatus> = {
  New: 'new',
  InConversation: 'inConversation',
  Scheduled: 'scheduled',
  Converted: 'converted',
  Lost: 'lost',
  Discarded: 'discarded',
};

const BACKEND_STATUS_MAP: Record<LeadStatus, string> = {
  new: 'New',
  inConversation: 'InConversation',
  scheduled: 'Scheduled',
  converted: 'Converted',
  lost: 'Lost',
  discarded: 'Discarded',
};

export function toLeadModel(dto: LeadDto): Lead {
  return {
    id: dto.id,
    contactName: dto.contactName,
    contactPhone: dto.contactPhone,
    message: dto.message ?? undefined,
    city: dto.city ?? undefined,
    source: fromBackendSource(dto.source),
    status: fromBackendStatus(dto.status),
    bookingId: dto.bookingId ?? undefined,
    bookingStatus: (dto.bookingStatus as BookingStatus) ?? undefined,
    createdAt: dto.createdAt,
  };
}

export function fromBackendSource(source: string): LeadSource {
  return SOURCE_MAP[source];
}

export function fromBackendStatus(status: string): LeadStatus {
  return STATUS_MAP[status];
}

export function toBackendSource(source: LeadSource): string {
  return BACKEND_SOURCE_MAP[source];
}

export function toBackendStatus(status: LeadStatus): string {
  return BACKEND_STATUS_MAP[status];
}
