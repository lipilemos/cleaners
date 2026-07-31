import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import {
  BookingsService,
  CreateLeadInput,
  UpdateLeadInput,
} from '@cleaners/data-access';
import { Lead, LeadStatus } from '@cleaners/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { PortalToolbarComponent } from '../../core/shell/portal-toolbar/portal-toolbar.component';
import { LeadCardComponent } from './lead-card/lead-card.component';
import {
  LeadFormDialogComponent,
  LeadFormDialogData,
  LeadFormDialogResult,
} from './lead-form-dialog/lead-form-dialog.component';
import { LeadsStore } from './leads.store';

interface LeadColumn {
  readonly status: LeadStatus;
  readonly titleKey: string;
  readonly leads: () => Lead[];
}

// Container da feature `leads` (quadro Kanban de contatos, ver docs/leads-feature): 5 colunas, uma
// por LeadStatus, com drag-and-drop via Angular CDK (LeadsStore.moveStatus faz a atualização
// otimista + persistência). Igual IncomingBookingsComponent, este componente não decide regra de
// negócio nenhuma — só reflete o estado do LeadsStore e traduz interação de UI em chamadas a ele.
@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [
    DragDropModule,
    MatButtonModule,
    MatIconModule,
    PortalToolbarComponent,
    LeadCardComponent,
    TranslocoPipe,
  ],
  templateUrl: './leads.component.html',
  styleUrl: './leads.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadsComponent implements OnInit {
  protected readonly store = inject(LeadsStore);
  private readonly dialog = inject(MatDialog);
  private readonly bookingsService = inject(BookingsService);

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
  ];

  ngOnInit(): void {
    this.store.load();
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

  protected onDelete(lead: Lead): void {
    this.store.deleteLead(lead.id);
  }

  protected onDrop(event: CdkDragDrop<Lead[]>, newStatus: LeadStatus): void {
    if (event.previousContainer === event.container) {
      return;
    }

    const lead = event.item.data as Lead;
    this.store.moveStatus(lead.id, newStatus);
  }
}
