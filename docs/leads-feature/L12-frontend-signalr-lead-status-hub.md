# L12 — Frontend: canal SignalR de leads (data-access)

**Repo:** `cleaners` (frontend) · **Prioridade:** P1 · **Depende de:** L06, L10

## Objetivo

Cliente Angular para o hub `/hubs/leads` (L06), mirror exato de `booking-status-hub/` já existente.

## Arquivos a criar

- `libs/shared/data-access/src/lib/lead-status-hub/lead-status.event.ts`
- `libs/shared/data-access/src/lib/lead-status-hub/lead-status-hub.service.ts`

## Arquivos a modificar

- `libs/shared/data-access/src/index.ts` (barrel export)

## Especificação técnica

### `lead-status.event.ts`

```typescript
import { Lead, LeadStatus } from '@cleaners/models';

// Payload dos eventos SignalR emitidos pelo hub `/hubs/leads` da API .NET (ver
// SignalRLeadNotifier/LeadService no backend). Consumido por LeadsStore (professional-portal,
// feature leads) para refletir criação/mudança de status de Lead em tempo real, mesmo padrão de
// BookingStatusEvent/BookingStatusHubService — preparado para, no futuro, um perfil de administrador
// de agência também escutar o mesmo canal para múltiplos profissionais.
export interface LeadCreatedEvent {
  readonly lead: Lead;
}

export interface LeadStatusChangedEvent {
  readonly leadId: string;
  readonly status: LeadStatus;
}
```

(`status` chega do backend como string PascalCase, ex. `"InConversation"` — aplicar o mesmo mapeamento PascalCase→camelCase de `STATUS_MAP` em `lead.dto.ts`, L11, antes de expor o evento tipado como `LeadStatus`.)

### `lead-status-hub.service.ts`

Mirror estrutural de `booking-status-hub.service.ts`:

```typescript
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@cleaners/util';
import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
} from '@microsoft/signalr';
import { Observable, Subject } from 'rxjs';
import { LeadCreatedEvent, LeadStatusChangedEvent } from './lead-status.event';

const LEAD_CREATED_HUB_EVENT = 'leadCreated';
const LEAD_STATUS_CHANGED_HUB_EVENT = 'leadStatusChanged';

@Injectable({ providedIn: 'root' })
export class LeadStatusHubService {
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly leadCreated$ = new Subject<LeadCreatedEvent>();
  private readonly leadStatusChanged$ = new Subject<LeadStatusChangedEvent>();

  private connection: HubConnection | null = null;

  readonly leadCreated: Observable<LeadCreatedEvent> =
    this.leadCreated$.asObservable();
  readonly leadStatusChanged: Observable<LeadStatusChangedEvent> =
    this.leadStatusChanged$.asObservable();

  connect(): void {
    if (this.connection) {
      return;
    }

    const hubOrigin = this.apiBaseUrl.replace(/\/api\/?$/, '');
    this.connection = new HubConnectionBuilder()
      .withUrl(`${hubOrigin}/hubs/leads`, { withCredentials: true })
      .withAutomaticReconnect()
      .build();

    this.connection.on(LEAD_CREATED_HUB_EVENT, (event: LeadCreatedEvent) => {
      this.leadCreated$.next(event);
    });
    this.connection.on(
      LEAD_STATUS_CHANGED_HUB_EVENT,
      (event: LeadStatusChangedEvent) => {
        this.leadStatusChanged$.next(event);
      },
    );

    void this.connection.start();
  }

  disconnect(): void {
    if (!this.connection) {
      return;
    }

    if (this.connection.state !== HubConnectionState.Disconnected) {
      void this.connection.stop();
    }

    this.connection = null;
  }
}
```

Nota: `BookingStatusHubService` expõe um único `events` para um único tipo de evento; `LeadStatusHubService` precisa de dois (`leadCreated` e `leadStatusChanged`) porque, diferente de `Booking` (que só notifica mudança de status), `Lead` também notifica criação. Se o time preferir manter a mesma forma de um único `Observable` discriminado por union type (`{ type: 'created'; ... } | { type: 'statusChanged'; ... }`), ajustar — mas manter a fidelidade ao restante do padrão (conexão, reconexão automática, `withCredentials`, cálculo de `hubOrigin`).

### Barrel export

`libs/shared/data-access/src/index.ts`: `export * from './lib/lead-status-hub/lead-status.event';` e `export * from './lib/lead-status-hub/lead-status-hub.service';`.

## Critério de verificação

- `nx build data-access` compila.
- Verificação funcional de ponta a ponta só é possível depois de L13 (o `LeadsStore` é quem efetivamente chama `connect()`/assina os eventos) — aqui o critério é a classe compilar e expor a API esperada.
