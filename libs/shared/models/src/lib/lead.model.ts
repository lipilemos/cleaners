export type LeadSource = 'landingPage' | 'adSite' | 'form' | 'clientPortal';

export type LeadStatus =
  'new' | 'inConversation' | 'scheduled' | 'converted' | 'lost';

export interface Lead {
  readonly id: string;
  readonly contactName: string;
  readonly contactPhone: string;
  readonly message?: string;
  readonly city?: string;
  readonly source: LeadSource;
  readonly status: LeadStatus;
  readonly bookingId?: string;
  readonly createdAt: string;
}
