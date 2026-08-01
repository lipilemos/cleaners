import { BookingStatus } from './booking.model';

export type LeadSource = 'landingPage' | 'adSite' | 'form' | 'clientPortal';

export type LeadStatus =
  'new' | 'inConversation' | 'scheduled' | 'converted' | 'lost' | 'discarded';

export interface Lead {
  readonly id: string;
  readonly contactName: string;
  readonly contactPhone: string;
  readonly message?: string;
  readonly city?: string;
  readonly source: LeadSource;
  readonly status: LeadStatus;
  readonly bookingId?: string;
  // Status do Booking vinculado (LeadService.ToDto, cleaners-api) — ausente quando bookingId também está
  // ausente. Existe para o quadro Kanban sinalizar visualmente um Lead cujo Booking ainda está 'pending'
  // (agendado pelo client-app, mas o profissional ainda não confirmou).
  readonly bookingStatus?: BookingStatus;
  readonly createdAt: string;
}
