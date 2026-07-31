# L16 — Frontend: `LeadsComponent` (quadro kanban)

**Repo:** `cleaners` (frontend) · **Prioridade:** P0 · **Depende de:** L14, L15

## Objetivo

Componente container da feature — o quadro Kanban propriamente dito, com drag-and-drop via Angular CDK (`@angular/cdk/drag-drop`, dependência já presente no `package.json` mas **nunca usada em nenhum lugar do repositório** — esta é a primeira vez estabelecendo esse padrão no projeto, então não existe um exemplo local para copiar; seguir a documentação oficial do CDK).

## Arquivos a criar

- `apps/professional-portal/src/app/features/leads/leads.component.ts`
- `apps/professional-portal/src/app/features/leads/leads.component.html`
- `apps/professional-portal/src/app/features/leads/leads.component.scss`

## Especificação técnica

### `leads.component.ts`

```typescript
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
import { BookingsService } from '@cleaners/data-access';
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
          this.store.createLead(result);
        }
      });
  }

  protected openEdit(lead: Lead): void {
    this.bookingsService.getMine().subscribe((bookings) => {
      this.dialog
        .open<
          LeadFormDialogComponent,
          LeadFormDialogData,
          LeadFormDialogResult
        >(LeadFormDialogComponent, {
          data: { mode: 'edit', lead, bookingOptions: bookings },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.store.updateLead(lead.id, result);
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
```

Nota sobre `openEdit`: chamar `BookingsService.getMine()` (já existente em `@cleaners/data-access`) toda vez que o dialog de edição abre é simples e correto, mas se isso se mostrar lento/repetitivo na prática, mover esse carregamento para o `LeadsStore`/`ngOnInit` do componente (carregar uma vez, reaproveitar) é uma otimização válida — não é obrigatório na primeira versão.

### `leads.component.html`

```html
<app-portal-toolbar />

<div class="leads-page">
  <div class="leads-page__header">
    <h1>{{ 'leads.title' | transloco }}</h1>
    <button
      mat-raised-button
      color="primary"
      type="button"
      (click)="openCreate()"
    >
      <mat-icon>add</mat-icon>
      {{ 'leads.newLeadButton' | transloco }}
    </button>
  </div>

  @if (store.actionErrorKey(); as errorKey) {
  <p class="leads-page__error" role="alert">{{ errorKey | transloco }}</p>
  }

  <div class="leads-board" cdkDropListGroup>
    @for (column of columns; track column.status) {
    <div class="leads-board__column">
      <h2>{{ column.titleKey | transloco }} ({{ column.leads().length }})</h2>
      <div
        class="leads-board__column-body"
        cdkDropList
        [cdkDropListData]="column.leads()"
        (cdkDropListDropped)="onDrop($event, column.status)"
      >
        @for (lead of column.leads(); track lead.id) {
        <app-lead-card
          [lead]="lead"
          [processing]="store.isProcessing(lead.id)"
          (edit)="openEdit(lead)"
          (delete)="onDelete(lead)"
          cdkDrag
          [cdkDragData]="lead"
        />
        } @empty {
        <p class="leads-board__empty">{{ 'leads.emptyColumn' | transloco }}</p>
        }
      </div>
    </div>
    }
  </div>
</div>
```

Controle de fluxo nativo (`@if`/`@for`/`@empty`) — nunca `*ngIf`/`*ngFor` (CLAUDE.md seção 2/4).

### `leads.component.scss`

Layout de 5 colunas lado a lado (`display: flex` ou `grid`), scroll horizontal em telas estreitas (`overflow-x: auto` no container `.leads-board`), cada `.leads-board__column-body` com `min-height` suficiente para ser um alvo de drop mesmo vazio.

## Critério de verificação

- `nx build professional-portal` compila.
- Manual (depois de L17 dar acesso à rota): arrastar um card de uma coluna para outra move visualmente na hora (otimista) e persiste depois do reload (`F5`).
- Criar um novo lead pelo botão "+ Novo contato" faz o card aparecer na coluna "Novo".
- Editar um lead vinculando um `Booking` e excluir um lead funcionam.
