import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { DateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { LANG_TO_LOCALE_MAPPING, LanguageStore } from '@cleaners/i18n';
import { Booking } from '@cleaners/models';
import { CancelReasonDialogComponent } from '@cleaners/ui';
import { toDateKey } from '@cleaners/util';
import { TranslocoPipe } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';
import { LocationStore } from '../../core/location/location.store';
import { PortalToolbarComponent } from '../../core/shell/portal-toolbar/portal-toolbar.component';
import { BookingCardComponent } from './booking-card/booking-card.component';
import { IncomingBookingsStore } from './incoming-bookings.store';

// CSS aplicado à célula do mat-calendar (aba Calendário) quando o dia tem ao menos um Booking.
// Prioridade de destaque quando o dia tem Bookings em mais de um status: o que exige mais atenção do
// profissional aparece primeiro.
const CALENDAR_DAY_STATUS_PRIORITY: readonly Booking['status'][] = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
];

const CALENDAR_DAY_CLASS_BY_STATUS: Record<Booking['status'], string> = {
  pending: 'incoming-bookings__calendar-day--pending',
  confirmed: 'incoming-bookings__calendar-day--confirmed',
  completed: 'incoming-bookings__calendar-day--completed',
  cancelled: 'incoming-bookings__calendar-day--cancelled',
};

// Container da feature `incoming-bookings` (T28/T29/T32, ver skill google-calendar-mcp-scheduling):
// lista os pedidos recebidos pelo profissional logado, aceita/recusa e reflete atualizações em tempo
// real via SignalR (delegado ao store). O contato do cliente (T29, CLAUDE.md secao 5.4) é renderizado
// pelo BookingCardComponent, em dois níveis (básico desde 'pending', endereço exato só a partir de
// 'confirmed'/'completed'), sempre só quando `booking.customerContact` vem preenchido pelo backend —
// este componente não decide isso, apenas reflete o que a API devolve.
@Component({
  selector: 'app-incoming-bookings',
  standalone: true,
  imports: [
    MatDatepickerModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    BookingCardComponent,
    PortalToolbarComponent,
    TranslocoDatePipe,
    TranslocoPipe,
  ],
  templateUrl: './incoming-bookings.component.html',
  styleUrl: './incoming-bookings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncomingBookingsComponent {
  protected readonly store = inject(IncomingBookingsStore);
  protected readonly locationStore = inject(LocationStore);

  private readonly dateAdapter = inject<DateAdapter<Date>>(DateAdapter);
  private readonly languageStore = inject(LanguageStore);
  private readonly dialog = inject(MatDialog);

  // Dia selecionado na aba Calendário — estado puramente de interação de UI (não é dado de domínio),
  // por isso vive no componente e não no store (mesmo padrão do rulesForm em AvailabilityComponent).
  protected readonly selectedDate = signal(new Date());

  protected readonly selectedDayBookings = computed(() =>
    (this.store.bookingsByDayKey().get(toDateKey(this.selectedDate())) ?? [])
      .slice()
      .sort((a, b) => a.startAt.localeCompare(b.startAt)),
  );

  constructor() {
    // Carrega a lista imediatamente — não pode ficar bloqueada esperando permissão de geolocalização.
    this.store.load();

    // A posição do profissional só serve para o backend calcular a distância até o cliente (ver
    // BookingsService.getMine); assim que ela resolve, recarrega pra preencher `distanceKm` nos cards.
    this.locationStore.requestCurrentPosition();
    effect(() => {
      if (this.locationStore.position()) {
        this.store.load();
      }
    });

    // mat-calendar não segue LanguageStore sozinho (seu DateAdapter é lido uma vez na injeção) —
    // sincroniza nomes de mês/dia com o idioma ativo, mesma fonte usada por TranslocoDatePipe.
    effect(() => {
      this.dateAdapter.setLocale(
        LANG_TO_LOCALE_MAPPING[this.languageStore.current()],
      );
    });
  }

  protected accept(booking: Booking): void {
    this.store.accept(booking.id);
  }

  protected complete(booking: Booking): void {
    this.store.complete(booking.id);
  }

  protected reject(booking: Booking): void {
    const dialogRef = this.dialog.open(CancelReasonDialogComponent);

    dialogRef.afterClosed().subscribe((reason) => {
      if (reason) {
        this.store.reject(booking.id, reason);
      }
    });
  }

  protected onCalendarDaySelected(date: Date | null): void {
    if (date) {
      this.selectedDate.set(date);
    }
  }

  // Referenciado no template como [dateClass] (campo, não método, para preservar `this` sem `.bind`).
  protected readonly calendarDayClass = (
    date: Date,
    view: 'month' | 'year' | 'multi-year',
  ): string => {
    if (view !== 'month') {
      return '';
    }

    const bookings = this.store.bookingsByDayKey().get(toDateKey(date));
    if (!bookings || bookings.length === 0) {
      return '';
    }

    const statuses = new Set(bookings.map((booking) => booking.status));
    const highlighted = CALENDAR_DAY_STATUS_PRIORITY.find((status) =>
      statuses.has(status),
    );
    return highlighted
      ? `incoming-bookings__calendar-day ${CALENDAR_DAY_CLASS_BY_STATUS[highlighted]}`
      : '';
  };
}
