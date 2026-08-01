import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  CalendarMcpService,
  CreateLeadInput,
  LeadsService,
  LeadStatusHubService,
  UpdateLeadInput,
} from '@cleaners/data-access';
import { Lead, LeadStatus } from '@cleaners/models';
import { Observable, Subscription, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

// Estado da feature `leads` (quadro Kanban de contatos), injetado no escopo da rota — mesmo padrão
// de IncomingBookingsStore: signals privados, computeds por coluna/status, atualização otimista no
// drag-and-drop, e um listener de tempo real (LeadStatusHubService, preparado para um futuro perfil
// de administrador de agência, ver CLAUDE.md/docs/leads-feature).
@Injectable()
export class LeadsStore implements OnDestroy {
  private readonly leadsService = inject(LeadsService);
  private readonly calendarMcpService = inject(CalendarMcpService);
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
  readonly discardedLeads = computed(() =>
    this._leads().filter((lead) => lead.status === 'discarded'),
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

  clearActionError(): void {
    this._actionErrorKey.set(null);
  }

  createLead(input: CreateLeadInput): void {
    this._actionErrorKey.set(null);

    this.leadsService.create(input).subscribe({
      next: (lead) => this._leads.set([lead, ...this._leads()]),
      error: () => this._actionErrorKey.set('leads.createErrorMessage'),
    });
  }

  updateLead(leadId: string, input: UpdateLeadInput): void {
    this._actionErrorKey.set(null);

    this.leadsService.update(leadId, input).subscribe({
      next: (lead) => this.upsertLead(lead),
      error: (error: unknown) => {
        // 409: o BookingId escolhido já foi vinculado a outro Lead entre o carregamento do select e
        // o salvamento (ex.: outra aba) — o filtro de leads.component.ts evita o caso comum, isto
        // cobre a corrida.
        const isConflict =
          error instanceof HttpErrorResponse && error.status === 409;
        this._actionErrorKey.set(
          isConflict
            ? 'leads.updateConflictErrorMessage'
            : 'leads.updateErrorMessage',
        );
      },
    });
  }

  deleteLead(leadId: string): void {
    this._actionErrorKey.set(null);

    this.leadsService.delete(leadId).subscribe({
      next: () => this._leads.set(this._leads().filter((l) => l.id !== leadId)),
      error: () => this._actionErrorKey.set('leads.deleteErrorMessage'),
    });
  }

  // Atualização otimista: o card já muda de coluna na hora do drop, antes da resposta HTTP — evita
  // o "salto" visual de esperar o round-trip pra mover o card. `targetIndex` é a posição (dentro da
  // coluna de destino) onde o card foi solto (CdkDragDrop.currentIndex) — sem isso o card reaparecia
  // sempre na posição que o array de leads já tinha (mais recente primeiro), ignorando onde o usuário
  // largou. Reverte pro snapshot anterior se o backend recusar (ex.: lead já foi excluído em outra aba).
  moveStatus(leadId: string, newStatus: LeadStatus, targetIndex: number): void {
    const snapshot = this._leads();
    const lead = snapshot.find((l) => l.id === leadId);
    if (!lead || lead.status === newStatus) {
      return;
    }

    // A coluna "Agendado" representa um contato com visita de fato marcada — sem um Booking
    // vinculado não há o que confirmar, então barra o drop antes de qualquer mudança otimista (nada
    // é escrito em _leads, o card simplesmente volta pra posição original no próximo re-render).
    if (newStatus === 'scheduled' && !lead.bookingId) {
      this._actionErrorKey.set('leads.moveRequiresBookingErrorMessage');
      return;
    }

    this.setProcessing(leadId, true);
    this._actionErrorKey.set(null);
    this._leads.set(
      LeadsStore.repositionAcrossStatus(
        snapshot,
        leadId,
        newStatus,
        targetIndex,
      ),
    );

    // Mover um Lead com Booking ainda pendente para a coluna "Agendado" é, na prática, o profissional
    // aceitando o pedido — confirma o Booking (mesma ação de IncomingBookingsStore.accept) antes de
    // persistir a mudança de status do Lead. Sem bookingId, ou com Booking já confirmado/concluído/
    // cancelado, é só reorganização de coluna, sem efeito colateral no Booking.
    const shouldConfirmBooking =
      newStatus === 'scheduled' &&
      !!lead.bookingId &&
      lead.bookingStatus === 'pending';

    // Tipado como Observable<unknown> — o resultado do confirmBooking não importa aqui, só sua
    // conclusão antes do updateStatus; sem a anotação, o TS não unifica os dois ramos do ternário
    // (Observable<Booking> | Observable<null>) num tipo com overloads compatíveis para .pipe().
    const confirmBooking$: Observable<unknown> = shouldConfirmBooking
      ? this.calendarMcpService.confirmBooking(lead.bookingId!)
      : of(null);

    confirmBooking$
      .pipe(switchMap(() => this.leadsService.updateStatus(leadId, newStatus)))
      .subscribe({
        next: (updated) => {
          this.upsertLead(updated);
          this.setProcessing(leadId, false);
        },
        error: () => {
          this._leads.set(snapshot);
          this.setProcessing(leadId, false);
          this._actionErrorKey.set(
            shouldConfirmBooking
              ? 'leads.confirmBookingErrorMessage'
              : 'leads.moveErrorMessage',
          );
        },
      });
  }

  // Reordenação dentro da mesma coluna (mesmo status) — puramente client-side, o backend não guarda
  // uma posição/ordem por lead (só status + createdAt). Sem isso, arrastar um card para outra posição
  // na mesma coluna não tinha efeito nenhum (onDrop ignorava o caso previousContainer === container) e
  // o card voltava pra posição original no próximo re-render.
  reorder(
    status: LeadStatus,
    previousIndex: number,
    currentIndex: number,
  ): void {
    const all = this._leads();
    const indices: number[] = [];
    all.forEach((lead, index) => {
      if (lead.status === status) {
        indices.push(index);
      }
    });

    const subset = indices.map((index) => all[index]);
    const [moved] = subset.splice(previousIndex, 1);
    subset.splice(currentIndex, 0, moved);

    const next = [...all];
    indices.forEach((originalIndex, position) => {
      next[originalIndex] = subset[position];
    });
    this._leads.set(next);
  }

  // Sem atualização otimista (diferente de moveStatus) — o agendamento de fato só existe depois da
  // resposta do backend (cria Booking + evento no Google Agenda), não faz sentido mover o card antes
  // disso.
  scheduleVisit(
    leadId: string,
    input: { startAt: string; endAt: string },
  ): void {
    this._actionErrorKey.set(null);
    this.setProcessing(leadId, true);

    this.leadsService.scheduleVisit(leadId, input).subscribe({
      next: (lead) => {
        this.upsertLead(lead);
        this.setProcessing(leadId, false);
      },
      error: () => {
        this.setProcessing(leadId, false);
        this._actionErrorKey.set('leads.scheduleErrorMessage');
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

  // Remove o lead do array plano e o reinsere logo antes do item que hoje ocupa `targetIndex` dentro
  // da coluna de destino (mesma leitura de posição que column.leads() faz: filtrar por status mantendo
  // a ordem do array plano) — se a coluna de destino não tiver `targetIndex` itens (ex.: coluna vazia
  // ou soltou depois do último card), cai no final do array plano, o que equivale a ser o último item
  // dessa coluna quando filtrado.
  private static repositionAcrossStatus(
    leads: Lead[],
    leadId: string,
    newStatus: LeadStatus,
    targetIndex: number,
  ): Lead[] {
    const withoutLead = leads.filter((l) => l.id !== leadId);
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) {
      return leads;
    }
    const moved: Lead = { ...lead, status: newStatus };

    let insertAt = withoutLead.length;
    let seenInTarget = 0;
    for (let i = 0; i < withoutLead.length; i++) {
      if (withoutLead[i].status === newStatus) {
        if (seenInTarget === targetIndex) {
          insertAt = i;
          break;
        }
        seenInTarget++;
      }
    }

    const next = [...withoutLead];
    next.splice(insertAt, 0, moved);
    return next;
  }

  ngOnDestroy(): void {
    this.createdSubscription?.unsubscribe();
    this.statusChangedSubscription?.unsubscribe();
    this.leadStatusHub.disconnect();
  }
}
