export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

// Dado sensível (CLAUDE.md secao 5.4), preenchido pelo backend (BookingService.ToDto, cleaners-api) em
// dois níveis, sempre só quando quem pede é a sessão do Professional dono do booking: name/phone/city/
// state/zipCode/distanceKm já a partir de 'pending' (o profissional pode precisar contatar ou avaliar
// deslocamento antes de aceitar); address/number (endereço exato) só a partir de 'confirmed'/'completed'.
// distanceKm só vem preenchido quando a chamada a BookingsService.getMine informou a posição atual do
// profissional — nunca é calculado a partir da lat/lng do cliente, que nunca chega ao Angular.
export interface BookingCustomerContact {
  readonly name: string;
  readonly phone: string;
  readonly city: string;
  // Ausente para um agendamento avulso (sem User, ver Booking.userId abaixo) — o contato vem só do Lead
  // (nome/telefone/cidade), sem estado/CEP/endereço exato/distância.
  readonly state?: string;
  readonly zipCode?: string;
  readonly address?: string;
  readonly number?: string;
  readonly distanceKm?: number;
}

export interface Booking {
  readonly id: string;
  // Ausente quando o Booking nasce sem User cadastrado (agendado pelo profissional a partir de um Lead,
  // ver ScheduleLeadVisitRequest/professional-portal feature leads) — o contato vem de customerContact.
  readonly userId?: string;
  readonly professionalId: string;
  readonly startAt: string;
  readonly endAt: string;
  readonly status: BookingStatus;
  // ID do evento correspondente na Google Agenda do profissional (ver skill google-calendar-mcp-scheduling).
  readonly calendarEventId?: string;
  readonly customerContact?: BookingCustomerContact;
  // Justificativa obrigatória de quem recusou/cancelou (User ou Professional) — só vem preenchida pelo
  // backend quando status === 'cancelled' (BookingService.CancelAsync, cleaners-api).
  readonly cancellationReason?: string;
  // Quem tomou a ação que levou a 'cancelled' — mesmo vocabulário PascalCase de UserAccountDto.accountType/
  // ProfessionalAccountDto.accountType. Preenchido junto com cancellationReason, sempre ausente fora de
  // 'cancelled'.
  readonly cancelledBy?: 'User' | 'Professional';
  // true quando já existe uma Review para este Booking (BookingService.ToDto, cleaners-api). Só
  // relevante quando status === 'completed'; usado por my-bookings para decidir entre mostrar o botão
  // "Avaliar" ou um rótulo "já avaliado" (evita tentar criar uma segunda Review para o mesmo Booking).
  readonly hasReview: boolean;
}

// Visita de estimativa gratuita (free estimate): não referencia um Service — o profissional visita o
// local, avalia e informa o preço pessoalmente (ver CLAUDE.md 5.3).
export interface CreateBookingRequest {
  readonly professionalId: string;
  readonly startAt: string;
  readonly endAt: string;
  // Gerado no client para permitir retry seguro sem duplicar o booking em caso de falha de rede.
  readonly requestId: string;
}

export interface TimeSlot {
  readonly startAt: string;
  readonly endAt: string;
}
