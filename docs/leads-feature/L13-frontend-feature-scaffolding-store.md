# L13 — Frontend: scaffolding da feature (`leads.routes.ts` + `LeadsStore`)

**Repo:** `cleaners` (frontend) · **Prioridade:** P0 · **Depende de:** L11, L12

## Objetivo

Criar a rota da feature e o store de estado (`LeadsStore`), seguindo fielmente o padrão de `IncomingBookingsStore` — signals privados, computeds por coluna, atualização otimista, e o listener de tempo real.

## Arquivos a criar

- `apps/professional-portal/src/app/features/leads/leads.routes.ts`
- `apps/professional-portal/src/app/features/leads/leads.store.ts`

(`leads.component.ts` é criado em L16 — este arquivo referencia `leads.component` no `loadComponent`, mas o componente em si só existe depois.)

## Especificação técnica

### `leads.routes.ts`

```typescript
import { Routes } from '@angular/router';
import { LeadsStore } from './leads.store';

export const leadsRoutes: Routes = [
  {
    path: '',
    providers: [LeadsStore],
    loadComponent: () =>
      import('./leads.component').then((m) => m.LeadsComponent),
  },
];
```

### `leads.store.ts`

```typescript
import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import { LeadsService, LeadStatusHubService } from '@cleaners/data-access';
import { Lead, LeadStatus } from '@cleaners/models';
import { Subscription } from 'rxjs';

@Injectable()
export class LeadsStore implements OnDestroy {
  private readonly leadsService = inject(LeadsService);
  private readonly leadStatusHub = inject(LeadStatusHubService);

  private readonly _leads = signal<Lead[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _processingIds = signal<ReadonlySet<string>>(new Set());
  private readonly _actionErrorKey = signal<string | null>(null);

  private createdSubscription: Subscription | null = null;
  private statusChangedSubscription: Subscription | null = null;

  readonly leads = this._leads.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly actionErrorKey = this._actionErrorKey.asReadonly();

  readonly newLeads = computed(() =>
    this._leads().filter((lead) => lead.status === 'new'),
  );
  readonly inConversationLeads = computed(() =>
    this._leads().filter((lead) => lead.status === 'inConversation'),
  );
  readonly scheduledLeads = computed(() =>
    this._leads().filter((lead) => lead.status === 'scheduled'),
  );
  readonly convertedLeads = computed(() =>
    this._leads().filter((lead) => lead.status === 'converted'),
  );
  readonly lostLeads = computed(() =>
    this._leads().filter((lead) => lead.status === 'lost'),
  );

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    this.leadsService.getMine().subscribe({
      next: (leads) => {
        this._leads.set(leads);
        this._loading.set(false);
        this.listenForUpdates();
      },
      error: () => {
        this._error.set('leads.loadErrorMessage');
        this._loading.set(false);
      },
    });
  }

  isProcessing(leadId: string): boolean {
    return this._processingIds().has(leadId);
  }

  createLead(input: Parameters<LeadsService['create']>[0]): void {
    this._actionErrorKey.set(null);

    this.leadsService.create(input).subscribe({
      next: (lead) => this._leads.set([lead, ...this._leads()]),
      error: () => this._actionErrorKey.set('leads.createErrorMessage'),
    });
  }

  updateLead(
    leadId: string,
    input: Parameters<LeadsService['update']>[1],
  ): void {
    this._actionErrorKey.set(null);

    this.leadsService.update(leadId, input).subscribe({
      next: (lead) => this.upsertLead(lead),
      error: () => this._actionErrorKey.set('leads.updateErrorMessage'),
    });
  }

  deleteLead(leadId: string): void {
    this._actionErrorKey.set(null);

    this.leadsService.delete(leadId).subscribe({
      next: () => this._leads.set(this._leads().filter((l) => l.id !== leadId)),
      error: () => this._actionErrorKey.set('leads.deleteErrorMessage'),
    });
  }

  // Atualização otimista: o card já muda de coluna na hora do drop, antes da resposta HTTP —
  // evita o "salto" visual de esperar o round-trip pra mover o card. Reverte se o backend recusar
  // (ex.: lead já foi excluído em outra aba).
  moveStatus(leadId: string, newStatus: LeadStatus): void {
    const previous = this._leads().find((l) => l.id === leadId)?.status;
    if (!previous || previous === newStatus) {
      return;
    }

    this.setProcessing(leadId, true);
    this._actionErrorKey.set(null);
    this._leads.set(
      this._leads().map((l) =>
        l.id === leadId ? { ...l, status: newStatus } : l,
      ),
    );

    this.leadsService.updateStatus(leadId, newStatus).subscribe({
      next: (lead) => {
        this.upsertLead(lead);
        this.setProcessing(leadId, false);
      },
      error: () => {
        this._leads.set(
          this._leads().map((l) =>
            l.id === leadId ? { ...l, status: previous } : l,
          ),
        );
        this.setProcessing(leadId, false);
        this._actionErrorKey.set('leads.moveErrorMessage');
      },
    });
  }

  private listenForUpdates(): void {
    if (this.createdSubscription) {
      return;
    }

    this.leadStatusHub.connect();

    this.createdSubscription = this.leadStatusHub.leadCreated.subscribe(
      (event) => {
        const exists = this._leads().some((l) => l.id === event.lead.id);
        if (!exists) {
          this._leads.set([event.lead, ...this._leads()]);
        }
      },
    );

    this.statusChangedSubscription =
      this.leadStatusHub.leadStatusChanged.subscribe((event) => {
        this._leads.set(
          this._leads().map((l) =>
            l.id === event.leadId ? { ...l, status: event.status } : l,
          ),
        );
      });
  }

  private upsertLead(lead: Lead): void {
    const exists = this._leads().some((existing) => existing.id === lead.id);
    this._leads.set(
      exists
        ? this._leads().map((existing) =>
            existing.id === lead.id ? lead : existing,
          )
        : [lead, ...this._leads()],
    );
  }

  private setProcessing(leadId: string, processing: boolean): void {
    const next = new Set(this._processingIds());
    if (processing) {
      next.add(leadId);
    } else {
      next.delete(leadId);
    }
    this._processingIds.set(next);
  }

  ngOnDestroy(): void {
    this.createdSubscription?.unsubscribe();
    this.statusChangedSubscription?.unsubscribe();
    this.leadStatusHub.disconnect();
  }
}
```

Pontos que precisam de atenção ao implementar de verdade (os tipos `Parameters<LeadsService['create']>[0]` acima são só um placeholder de especificação — usar os tipos nomeados reais `CreateLeadInput`/`UpdateLeadInput` de L11 na implementação):

- `@Injectable()` **sem** `providedIn: 'root'` — o store é escopado à rota via `providers: [LeadsStore]` em `leads.routes.ts`, igual `IncomingBookingsStore`.
- Os 5 computeds cobrem as 5 colunas do Kanban 1:1 — o componente (L16) nunca filtra `leads()` diretamente no template, sempre consome os computeds já prontos.

## Critério de verificação

- `nx build professional-portal` compila (mesmo sem `LeadsComponent`/`LeadCardComponent` ainda existirem, o `loadComponent` é lazy — mas o `LeadsStore` isolado já deve compilar e ser instanciável).
- Revisar que nenhum método do store faz cálculo de negócio além de filtrar por status local — toda decisão de "isso é permitido?" continua vindo do backend.
