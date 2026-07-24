import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import {
  BookingStatusHubService,
  BookingsService,
  CalendarMcpService,
  ProfessionalsService,
} from '@cleaners/data-access';
import { Booking, Professional } from '@cleaners/models';
import { Subscription, forkJoin } from 'rxjs';

// Estado da feature `my-bookings` (client-app): "meus agendamentos" do usuário logado, agrupados por
// status (mesmo padrão de IncomingBookingsStore no professional-portal, ver skill
// google-calendar-mcp-scheduling). Cancelar usa o mesmo endpoint de domínio já usado pelo profissional
// (CalendarMcpService.cancelBooking aceita User ou Professional dono, CLAUDE.md secao 1.3) — nunca
// decide localmente se a ação é permitida, só reflete a resposta do backend.
@Injectable()
export class MyBookingsStore implements OnDestroy {
  private readonly bookingsService = inject(BookingsService);
  private readonly calendarMcpService = inject(CalendarMcpService);
  private readonly professionalsService = inject(ProfessionalsService);
  private readonly bookingStatusHub = inject(BookingStatusHubService);

  private readonly _bookings = signal<Booking[]>([]);
  private readonly _professionalsById = signal<
    ReadonlyMap<string, Professional>
  >(new Map());
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _processingIds = signal<ReadonlySet<string>>(new Set());
  private readonly _actionErrorKey = signal<string | null>(null);

  private hubSubscription: Subscription | null = null;

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly actionErrorKey = this._actionErrorKey.asReadonly();
  readonly professionalsById = this._professionalsById.asReadonly();

  readonly pendingBookings = computed(() =>
    this._bookings()
      .filter((booking) => booking.status === 'pending')
      .sort((a, b) => a.startAt.localeCompare(b.startAt)),
  );

  readonly confirmedBookings = computed(() =>
    this._bookings()
      .filter((booking) => booking.status === 'confirmed')
      .sort((a, b) => a.startAt.localeCompare(b.startAt)),
  );

  readonly historyBookings = computed(() =>
    this._bookings()
      .filter(
        (booking) =>
          booking.status === 'completed' || booking.status === 'cancelled',
      )
      .sort((a, b) => b.startAt.localeCompare(a.startAt)),
  );

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    this.bookingsService.getMine().subscribe({
      next: (bookings) => {
        this._bookings.set(bookings);
        this._loading.set(false);
        this.loadMissingProfessionals(bookings);
        this.listenForUpdates();
      },
      error: () => {
        this._error.set('myBookings.loadErrorMessage');
        this._loading.set(false);
      },
    });
  }

  isProcessing(bookingId: string): boolean {
    return this._processingIds().has(bookingId);
  }

  cancel(bookingId: string, reason: string): void {
    this.setProcessing(bookingId, true);
    this._actionErrorKey.set(null);

    this.calendarMcpService.cancelBooking(bookingId, reason).subscribe({
      next: (booking) => {
        this.upsertBooking(booking);
        this.setProcessing(bookingId, false);
      },
      error: () => {
        this.setProcessing(bookingId, false);
        this._actionErrorKey.set('myBookings.cancelErrorMessage');
      },
    });
  }

  private loadMissingProfessionals(bookings: readonly Booking[]): void {
    const known = this._professionalsById();
    const missingIds = [
      ...new Set(bookings.map((booking) => booking.professionalId)),
    ].filter((id) => !known.has(id));

    if (missingIds.length === 0) {
      return;
    }

    forkJoin(
      missingIds.map((id) => this.professionalsService.getById(id)),
    ).subscribe({
      next: (professionals) => {
        const next = new Map(this._professionalsById());
        for (const professional of professionals) {
          next.set(professional.id, professional);
        }
        this._professionalsById.set(next);
      },
      // Nome/foto do profissional é só enriquecimento de exibição — o card segue funcional sem eles.
      error: () => undefined,
    });
  }

  private listenForUpdates(): void {
    if (this.hubSubscription) {
      return;
    }

    this.bookingStatusHub.connect();
    this.hubSubscription = this.bookingStatusHub.events.subscribe((event) => {
      const known = this._bookings().find(
        (booking) => booking.id === event.bookingId,
      );
      if (!known) {
        return;
      }

      // Cancelamento chegou por uma via que não passou por cancel() deste store (ex.: o profissional
      // recusou/cancelou enquanto esta tela estava aberta) — busca o Booking completo pra trazer o
      // motivo, que só vem pela resposta HTTP (mesmo padrão de IncomingBookingsStore.listenForUpdates).
      if (event.status === 'cancelled' && !known.cancellationReason) {
        this.bookingsService.getById(event.bookingId).subscribe({
          next: (booking) => this.upsertBooking(booking),
          error: () => undefined,
        });
        return;
      }

      this._bookings.set(
        this._bookings().map((booking) =>
          booking.id === event.bookingId
            ? { ...booking, status: event.status }
            : booking,
        ),
      );
    });
  }

  private upsertBooking(booking: Booking): void {
    const exists = this._bookings().some(
      (existing) => existing.id === booking.id,
    );
    this._bookings.set(
      exists
        ? this._bookings().map((existing) =>
            existing.id === booking.id ? booking : existing,
          )
        : [booking, ...this._bookings()],
    );
  }

  private setProcessing(bookingId: string, processing: boolean): void {
    const next = new Set(this._processingIds());
    if (processing) {
      next.add(bookingId);
    } else {
      next.delete(bookingId);
    }
    this._processingIds.set(next);
  }

  ngOnDestroy(): void {
    this.hubSubscription?.unsubscribe();
    this.bookingStatusHub.disconnect();
  }
}
