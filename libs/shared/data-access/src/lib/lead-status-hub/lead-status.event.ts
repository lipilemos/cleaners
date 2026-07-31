import { Lead, LeadStatus } from '@cleaners/models';

// Payload dos eventos SignalR emitidos pelo hub `/hubs/leads` da API .NET (ver
// SignalRLeadNotifier/LeadService no backend). Consumido por LeadsStore (professional-portal,
// feature leads) para refletir criação/mudança de status de Lead em tempo real, mesmo padrão de
// BookingStatusEvent/BookingStatusHubService — preparado para, no futuro, um perfil de administrador
// de agência também escutar o mesmo canal para múltiplos profissionais.
export interface LeadCreatedEvent {
  readonly lead: Lead;
}

export interface LeadStatusChangedEvent {
  readonly leadId: string;
  readonly status: LeadStatus;
}
