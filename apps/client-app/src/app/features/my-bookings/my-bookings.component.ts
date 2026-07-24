import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { Booking } from '@cleaners/models';
import { CancelReasonDialogComponent } from '@cleaners/ui';
import { TranslocoPipe } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';
import { MyBookingsStore } from './my-bookings.store';

// Container da feature `my-bookings` (client-app): "meus agendamentos" do usuário logado, agrupados
// por status (mesmo padrão de IncomingBookingsComponent no professional-portal). Cancelamento delega
// inteiramente ao backend se é permitido (CLAUDE.md secao 1.1) — este componente só reflete a resposta.
@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    RouterLink,
    TranslocoDatePipe,
    TranslocoPipe,
  ],
  templateUrl: './my-bookings.component.html',
  styleUrl: './my-bookings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyBookingsComponent {
  protected readonly store = inject(MyBookingsStore);
  private readonly dialog = inject(MatDialog);

  // Tab pré-selecionada: Pendente (0) por padrão, mas Confirmados (1) quando não há nenhum pendente ao
  // carregar. Só decidida uma vez, no primeiro carregamento — depois disso o usuário controla livremente
  // (selectedIndexChange), sem pular de aba sozinha por causa de uma atualização em tempo real via hub.
  protected readonly selectedTabIndex = signal(0);
  private hasSetInitialTab = false;

  constructor() {
    this.store.load();

    effect(() => {
      if (this.hasSetInitialTab || this.store.loading() || this.store.error()) {
        return;
      }
      this.hasSetInitialTab = true;
      this.selectedTabIndex.set(
        this.store.pendingBookings().length === 0 ? 1 : 0,
      );
    });
  }

  protected cancel(booking: Booking): void {
    const dialogRef = this.dialog.open(CancelReasonDialogComponent);

    dialogRef.afterClosed().subscribe((reason) => {
      if (reason) {
        this.store.cancel(booking.id, reason);
      }
    });
  }

  protected statusKey(status: Booking['status']): string {
    return `bookingStatus.${status}`;
  }

  protected cancelledByKey(
    cancelledBy: NonNullable<Booking['cancelledBy']>,
  ): string {
    return `myBookings.cancelledBy${cancelledBy}`;
  }

  protected professionalName(booking: Booking): string {
    return (
      this.store.professionalsById().get(booking.professionalId)?.name ?? ''
    );
  }

  protected professionalRoute(booking: Booking): (string | undefined)[] {
    return ['/professionals', booking.professionalId];
  }

  protected reviewRoute(booking: Booking): string[] {
    return ['/bookings', booking.id, 'review'];
  }
}
