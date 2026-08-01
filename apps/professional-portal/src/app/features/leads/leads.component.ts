import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  viewChild,
} from '@angular/core';
import {
  CdkDragDrop,
  CdkDragMove,
  DragDropModule,
} from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import {
  BookingsService,
  CreateLeadInput,
  UpdateLeadInput,
} from '@cleaners/data-access';
import { Lead, LeadStatus } from '@cleaners/models';
import { AlertDialogComponent, AlertDialogData } from '@cleaners/ui';
import { TranslocoPipe } from '@jsverse/transloco';
import { PortalToolbarComponent } from '../../core/shell/portal-toolbar/portal-toolbar.component';
import { LeadCardComponent } from './lead-card/lead-card.component';
import { LeadListComponent } from './lead-list/lead-list.component';
import {
  LeadFormDialogComponent,
  LeadFormDialogData,
  LeadFormDialogResult,
} from './lead-form-dialog/lead-form-dialog.component';
import { LeadsStore } from './leads.store';
import {
  ScheduleLeadVisitDialogComponent,
  ScheduleLeadVisitDialogResult,
} from './schedule-lead-visit-dialog/schedule-lead-visit-dialog.component';

interface LeadColumn {
  readonly status: LeadStatus;
  readonly titleKey: string;
  readonly leads: () => Lead[];
}

// Container da feature `leads`: duas abas (mat-tab-group, mesmo padrão de ProfessionalsListComponent/
// ProfessionalProfileComponent) sobre o mesmo LeadsStore — "Quadro" (Kanban, 6 colunas por LeadStatus,
// drag-and-drop via Angular CDK, LeadsStore.moveStatus faz a atualização otimista + persistência) e
// "Lista" (LeadListComponent: visão tabular com filtro avançado, sem estado/HTTP próprio). Igual
// IncomingBookingsComponent, este componente não decide regra de negócio nenhuma — só reflete o estado
// do LeadsStore e traduz interação de UI em chamadas a ele.
@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [
    DragDropModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    PortalToolbarComponent,
    LeadCardComponent,
    LeadListComponent,
    TranslocoPipe,
  ],
  templateUrl: './leads.component.html',
  styleUrl: './leads.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadsComponent implements OnInit, OnDestroy {
  protected readonly store = inject(LeadsStore);
  private readonly dialog = inject(MatDialog);
  private readonly bookingsService = inject(BookingsService);

  constructor() {
    // Toda falha de ação do quadro (LeadsStore.actionErrorKey) vira um modal de alerta com botão OK,
    // em vez de um texto inline que passa despercebido — mesmo lugar único onde o erro já era exibido
    // antes (leads.component.html), só trocando a apresentação. `clearActionError()` no fechamento
    // cobre tanto o clique em OK quanto dispensar pelo backdrop/Esc (MatDialog trata os dois como
    // "fechado").
    effect(() => {
      const messageKey = this.store.actionErrorKey();
      if (!messageKey) {
        return;
      }

      this.dialog
        .open<AlertDialogComponent, AlertDialogData>(AlertDialogComponent, {
          data: { messageKey },
        })
        .afterClosed()
        .subscribe(() => this.store.clearActionError());
    });
  }

  // Auto-scroll horizontal do quadro durante o drag: o CDK só faz auto-scroll automático do ancestral
  // rolável mais próximo em alguns cenários, e aqui não estava disparando de forma confiável para o
  // scroll horizontal do `.leads-board` — sem isso, arrastar um card até uma coluna fora da tela (ex.:
  // "Descartados", a última) era impossível, pois soltar o botão do mouse pra rolar cancelava o drag.
  // `viewChild`/template ref (`#board`) em vez de injetar via serviço porque é um acesso a DOM puro,
  // não uma dependência.
  private readonly boardRef = viewChild<ElementRef<HTMLElement>>('board');
  private static readonly AUTO_SCROLL_EDGE_PX = 80;
  private static readonly AUTO_SCROLL_MAX_SPEED_PX = 18;
  private pointerX = 0;
  private autoScrollFrameId: number | null = null;

  protected readonly columns: LeadColumn[] = [
    { status: 'new', titleKey: 'leads.column.new', leads: this.store.newLeads },
    {
      status: 'inConversation',
      titleKey: 'leads.column.inConversation',
      leads: this.store.inConversationLeads,
    },
    {
      status: 'scheduled',
      titleKey: 'leads.column.scheduled',
      leads: this.store.scheduledLeads,
    },
    {
      status: 'converted',
      titleKey: 'leads.column.converted',
      leads: this.store.convertedLeads,
    },
    {
      status: 'lost',
      titleKey: 'leads.column.lost',
      leads: this.store.lostLeads,
    },
    {
      status: 'discarded',
      titleKey: 'leads.column.discarded',
      leads: this.store.discardedLeads,
    },
  ];

  ngOnInit(): void {
    this.store.load();
  }

  ngOnDestroy(): void {
    this.stopAutoScroll();
  }

  protected onDragStarted(): void {
    if (this.autoScrollFrameId === null) {
      this.autoScrollFrameId = requestAnimationFrame(this.runAutoScroll);
    }
  }

  protected onDragMoved(event: CdkDragMove): void {
    this.pointerX = event.pointerPosition.x;
  }

  protected onDragEnded(): void {
    this.stopAutoScroll();
  }

  private readonly runAutoScroll = (): void => {
    const board = this.boardRef()?.nativeElement;
    if (board) {
      const rect = board.getBoundingClientRect();
      const leftGap = this.pointerX - rect.left;
      const rightGap = rect.right - this.pointerX;

      if (leftGap < LeadsComponent.AUTO_SCROLL_EDGE_PX) {
        board.scrollLeft -= LeadsComponent.speedFor(leftGap);
      } else if (rightGap < LeadsComponent.AUTO_SCROLL_EDGE_PX) {
        board.scrollLeft += LeadsComponent.speedFor(rightGap);
      }
    }

    this.autoScrollFrameId = requestAnimationFrame(this.runAutoScroll);
  };

  private static speedFor(gapPx: number): number {
    const proximity =
      1 - Math.max(gapPx, 0) / LeadsComponent.AUTO_SCROLL_EDGE_PX;
    return Math.max(
      4,
      Math.round(LeadsComponent.AUTO_SCROLL_MAX_SPEED_PX * proximity),
    );
  }

  private stopAutoScroll(): void {
    if (this.autoScrollFrameId !== null) {
      cancelAnimationFrame(this.autoScrollFrameId);
      this.autoScrollFrameId = null;
    }
  }

  protected openCreate(): void {
    this.dialog
      .open<LeadFormDialogComponent, LeadFormDialogData, LeadFormDialogResult>(
        LeadFormDialogComponent,
        { data: { mode: 'create' } },
      )
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.store.createLead(result as CreateLeadInput);
        }
      });
  }

  protected openEdit(lead: Lead): void {
    this.bookingsService.getMine().subscribe((bookings) => {
      // Um Booking só pode estar vinculado a um Lead por vez (índice único no backend) — exclui do
      // select os bookings já vinculados a OUTRO Lead, mantendo o próprio booking deste Lead (se
      // houver) selecionável.
      const linkedToOtherLead = new Set(
        this.store
          .leads()
          .filter((l) => l.id !== lead.id && l.bookingId)
          .map((l) => l.bookingId),
      );
      const bookingOptions = bookings.filter(
        (booking) => !linkedToOtherLead.has(booking.id),
      );

      this.dialog
        .open<
          LeadFormDialogComponent,
          LeadFormDialogData,
          LeadFormDialogResult
        >(LeadFormDialogComponent, {
          data: { mode: 'edit', lead, bookingOptions },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.store.updateLead(lead.id, result as UpdateLeadInput);
          }
        });
    });
  }

  protected openSchedule(lead: Lead): void {
    this.dialog
      .open<
        ScheduleLeadVisitDialogComponent,
        undefined,
        ScheduleLeadVisitDialogResult
      >(ScheduleLeadVisitDialogComponent)
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.store.scheduleVisit(lead.id, result);
        }
      });
  }

  protected onDelete(lead: Lead): void {
    this.store.deleteLead(lead.id);
  }

  protected onDrop(event: CdkDragDrop<Lead[]>, newStatus: LeadStatus): void {
    const lead = event.item.data as Lead;

    if (event.previousContainer === event.container) {
      if (event.previousIndex !== event.currentIndex) {
        this.store.reorder(newStatus, event.previousIndex, event.currentIndex);
      }
      return;
    }

    this.store.moveStatus(lead.id, newStatus, event.currentIndex);
  }
}
