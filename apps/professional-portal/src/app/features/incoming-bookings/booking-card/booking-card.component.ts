import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Booking } from '@cleaners/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';

// Card de agendamento da feature incoming-bookings — extraído porque aparecia duplicado 4x no template
// (abas Calendário/Pendentes/Confirmados/Histórico) e o bloco de contato do cliente (CLAUDE.md secao
// 5.4, ver BookingCustomerContact) cresceu demais pra continuar copiado em cada aba. Só exibição: não
// decide se o contato deve aparecer, apenas reflete `booking.customerContact` quando o backend o envia.
@Component({
  selector: 'app-booking-card',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    TranslocoDatePipe,
    TranslocoPipe,
  ],
  templateUrl: './booking-card.component.html',
  styleUrl: './booking-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingCardComponent {
  readonly booking = input.required<Booking>();
  readonly processing = input(false);
  // Histórico não mostra o fim do horário (só o momento em que a visita começou); as demais abas mostram.
  readonly showEndTime = input(true);
  // Calendário e Histórico misturam status na mesma lista, então precisam do rótulo; Pendentes/
  // Confirmados já deixam o status implícito pela aba.
  readonly showStatusLabel = input(false);
  // Só a aba Calendário pinta a borda do card com a cor da legenda (pending/confirmed/completed/
  // cancelled) — nas demais abas o status já está implícito (Pendentes/Confirmados) ou a borda
  // colorida não foi pedida (Histórico).
  readonly borderByStatus = input(false);

  readonly accept = output<void>();
  readonly reject = output<void>();
  readonly complete = output<void>();

  // Nunca loga o telefone (CLAUDE.md secao 5.4) — só monta o href `tel:`, tratado pelo próprio
  // navegador/dispositivo, sem passar pela URL da aplicação nem por analytics.
  protected telHref(phone: string): string {
    return `tel:${phone.replace(/\D/g, '')}`;
  }

  protected statusKey(status: Booking['status']): string {
    return `bookingStatus.${status}`;
  }

  protected cancelledByKey(
    cancelledBy: NonNullable<Booking['cancelledBy']>,
  ): string {
    return `incomingBookings.cancelledBy${cancelledBy}`;
  }
}
