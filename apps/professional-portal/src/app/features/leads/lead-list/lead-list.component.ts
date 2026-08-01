import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Lead, LeadSource, LeadStatus } from '@cleaners/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';

const SOURCES: LeadSource[] = ['landingPage', 'adSite', 'form', 'clientPortal'];
const STATUSES: LeadStatus[] = [
  'new',
  'inConversation',
  'scheduled',
  'converted',
  'lost',
  'discarded',
];

const DISPLAYED_COLUMNS = [
  'contactName',
  'contactPhone',
  'city',
  'source',
  'status',
  'createdAt',
  'actions',
];

// Aba "Lista" da feature `leads`: visão tabular dos mesmos contatos do quadro Kanban (recebidos via
// input, sem chamada HTTP própria), com um painel de filtro avançado à esquerda. Filtragem é derivação
// de UI local sobre uma lista já carregada pelo LeadsStore (CLAUDE.md secao 1.1) — nunca uma nova busca
// no backend, que hoje não suporta esses parâmetros em GET /api/leads. A ação de editar é delegada ao
// componente pai (LeadsComponent.openEdit), que já concentra a lógica de buscar bookings elegíveis.
@Component({
  selector: 'app-lead-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    TranslocoDatePipe,
    TranslocoPipe,
  ],
  templateUrl: './lead-list.component.html',
  styleUrl: './lead-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadListComponent {
  private readonly formBuilder = inject(FormBuilder);

  readonly leads = input.required<Lead[]>();

  readonly edit = output<Lead>();

  protected readonly sources = SOURCES;
  protected readonly statuses = STATUSES;
  protected readonly displayedColumns = DISPLAYED_COLUMNS;

  protected readonly filterForm = this.formBuilder.nonNullable.group({
    contactName: '',
    city: '',
    source: this.formBuilder.control<LeadSource | null>(null),
    status: this.formBuilder.control<LeadStatus | null>(null),
  });

  private readonly filters = toSignal(this.filterForm.valueChanges, {
    initialValue: this.filterForm.getRawValue(),
  });

  protected readonly hasActiveFilters = computed(() => {
    const { contactName, city, source, status } = this.filters();
    return !!contactName || !!city || !!source || !!status;
  });

  protected readonly filteredLeads = computed(() => {
    const { contactName, city, source, status } = this.filters();
    const contactNameTerm = (contactName ?? '').trim().toLowerCase();
    const cityTerm = (city ?? '').trim().toLowerCase();

    return this.leads().filter((lead) => {
      if (
        contactNameTerm &&
        !lead.contactName.toLowerCase().includes(contactNameTerm)
      ) {
        return false;
      }
      if (cityTerm && !(lead.city ?? '').toLowerCase().includes(cityTerm)) {
        return false;
      }
      if (source && lead.source !== source) {
        return false;
      }
      if (status && lead.status !== status) {
        return false;
      }
      return true;
    });
  });

  // Estado do mat-sort (coluna ativa + direção) como signal — reordenação é derivação de UI local
  // sobre `filteredLeads()`, sem MatTableDataSource (que exigiria RxJS/effect pra ligar ao MatSort);
  // `source`/`status` ordenam pela posição em SOURCES/STATUSES (mesma ordem lógica das colunas do
  // quadro Kanban), não alfabética pela chave i18n.
  private readonly sortState = signal<Sort>({ active: '', direction: '' });

  protected readonly sortedLeads = computed(() => {
    const leads = this.filteredLeads();
    const { active, direction } = this.sortState();
    if (!active || !direction) {
      return leads;
    }

    const factor = direction === 'asc' ? 1 : -1;
    return [...leads].sort(
      (a, b) => factor * LeadListComponent.compareByColumn(a, b, active),
    );
  });

  protected onSortChange(sort: Sort): void {
    this.sortState.set(sort);
  }

  private static compareByColumn(a: Lead, b: Lead, column: string): number {
    switch (column) {
      case 'contactName':
        return a.contactName.localeCompare(b.contactName);
      case 'contactPhone':
        return a.contactPhone.localeCompare(b.contactPhone);
      case 'city':
        return (a.city ?? '').localeCompare(b.city ?? '');
      case 'source':
        return SOURCES.indexOf(a.source) - SOURCES.indexOf(b.source);
      case 'status':
        return STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status);
      case 'createdAt':
        return a.createdAt.localeCompare(b.createdAt);
      default:
        return 0;
    }
  }

  protected sourceLabelKey(source: LeadSource): string {
    return `leads.source.${source}`;
  }

  protected statusLabelKey(status: LeadStatus): string {
    return `leads.column.${status}`;
  }

  protected clearFilters(): void {
    this.filterForm.reset({
      contactName: '',
      city: '',
      source: null,
      status: null,
    });
  }

  // Mesmo raciocínio de LeadCardComponent.telHref (CLAUDE.md secao 5.4): nunca logar o telefone, só
  // montar o href `tel:` tratado pelo próprio navegador/dispositivo.
  protected telHref(phone: string): string {
    return `tel:${phone.replace(/\D/g, '')}`;
  }
}
