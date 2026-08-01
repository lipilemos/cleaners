import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { SessionStore } from '@cleaners/auth';
import { CalendarMcpService } from '@cleaners/data-access';
import { TimeSlot } from '@cleaners/models';
import { addDays, toDateKey, toLocalIsoString } from '@cleaners/util';
import { TranslocoPipe } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';
import { ProfessionalAccount } from '../../../core/session/professional-account';

export interface ScheduleLeadVisitDialogResult {
  readonly startAt: string;
  readonly endAt: string;
}

// Dialog reutilizável (MatDialog, CLAUDE.md secao 2) para o profissional escolher um horário livre da
// própria agenda e agendar a visita de um Lead sem conta (LS12) — não recebe `data` de entrada, busca a
// disponibilidade do próprio profissional logado. Reaproveita a janela de 14 dias e os utilitários já
// usados por BookingStore (client-app/features/booking), sem tocar naquela feature (decisão de escopo
// registrada em docs/lead-visit-scheduling/00-overview.md).
@Component({
  selector: 'app-schedule-lead-visit-dialog',
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatRadioModule,
    TranslocoDatePipe,
    TranslocoPipe,
  ],
  templateUrl: './schedule-lead-visit-dialog.component.html',
  styleUrl: './schedule-lead-visit-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleLeadVisitDialogComponent {
  private readonly dialogRef =
    inject<
      MatDialogRef<
        ScheduleLeadVisitDialogComponent,
        ScheduleLeadVisitDialogResult | undefined
      >
    >(MatDialogRef);
  private readonly sessionStore =
    inject<SessionStore<ProfessionalAccount>>(SessionStore);
  private readonly calendarMcpService = inject(CalendarMcpService);

  private readonly _slots = signal<TimeSlot[]>([]);
  private readonly _loading = signal(true);
  protected readonly selectedSlot = signal<TimeSlot | null>(null);

  readonly slots = this._slots.asReadonly();
  readonly loading = this._loading.asReadonly();

  // Mesmo agrupamento por dia local de BookingStore.slotsByDayKey (client-app) — aqui só para separar
  // visualmente os dias na lista rolável, sem uma aba de calendário própria (decisão de escopo LS12).
  protected readonly slotsByDayKey = computed(() => {
    const map = new Map<string, TimeSlot[]>();
    for (const slot of this._slots()) {
      const key = toDateKey(new Date(slot.startAt));
      const existing = map.get(key);
      if (existing) {
        existing.push(slot);
      } else {
        map.set(key, [slot]);
      }
    }
    return map;
  });

  protected readonly dayKeys = computed(() =>
    Array.from(this.slotsByDayKey().keys()),
  );

  constructor() {
    const professionalId = this.sessionStore.account()?.id;
    if (!professionalId) {
      this._loading.set(false);
      return;
    }

    const from = new Date();
    const to = addDays(from, 14);
    this.calendarMcpService
      .getAvailability(
        professionalId,
        toLocalIsoString(from),
        toLocalIsoString(to),
      )
      .subscribe({
        next: (slots) => {
          this._slots.set(slots);
          this._loading.set(false);
        },
        error: () => this._loading.set(false),
      });
  }

  protected selectSlot(slot: TimeSlot): void {
    this.selectedSlot.set(slot);
  }

  protected confirm(): void {
    const slot = this.selectedSlot();
    if (!slot) {
      return;
    }
    this.dialogRef.close({ startAt: slot.startAt, endAt: slot.endAt });
  }

  protected cancel(): void {
    this.dialogRef.close(undefined);
  }
}
