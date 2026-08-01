import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Lead } from '@cleaners/models';
import { TranslocoPipe } from '@jsverse/transloco';

// Card individual de um Lead no quadro Kanban (feature leads). Mirror direto de
// BookingCardComponent (incoming-bookings/booking-card) no estilo/estrutura — aqui não há
// DragDropModule/cdkDrag: a diretiva de arrastar é aplicada de fora, na tag <app-lead-card>,
// pelo template do componente pai que renderiza as colunas do quadro.
@Component({
  selector: 'app-lead-card',
  standalone: true,
  imports: [MatButtonModule, MatCardModule, MatIconModule, TranslocoPipe],
  templateUrl: './lead-card.component.html',
  styleUrl: './lead-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadCardComponent {
  readonly lead = input.required<Lead>();
  readonly processing = input(false);

  readonly edit = output<void>();
  readonly delete = output<void>();
  readonly schedule = output<void>();

  // Booking vinculado ainda não confirmado pelo profissional (agendado pelo client-app, mas
  // BookingService.ConfirmAsync ainda não rodou) — sinaliza isso no ícone de vínculo (CLAUDE.md 1.3,
  // LeadDto.BookingStatus).
  protected readonly isBookingPending = computed(
    () => this.lead().bookingStatus === 'pending',
  );
  protected readonly linkedIconLabelKey = computed(() =>
    this.isBookingPending()
      ? 'leads.linkedToBookingPendingLabel'
      : 'leads.linkedToBookingLabel',
  );

  // Mesmo raciocínio de BookingCardComponent.telHref (CLAUDE.md secao 5.4): nunca logar o telefone,
  // só montar o href `tel:` tratado pelo próprio navegador/dispositivo.
  protected telHref(phone: string): string {
    return `tel:${phone.replace(/\D/g, '')}`;
  }

  protected sourceKey(source: Lead['source']): string {
    return `leads.source.${source}`;
  }
}
