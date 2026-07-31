import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@cleaners/util';
import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
} from '@microsoft/signalr';
import { Observable, Subject } from 'rxjs';
import { fromBackendStatus, LeadDto, toLeadModel } from '../leads/lead.dto';
import { LeadCreatedEvent, LeadStatusChangedEvent } from './lead-status.event';

const LEAD_CREATED_HUB_EVENT = 'leadCreated';
const LEAD_STATUS_CHANGED_HUB_EVENT = 'leadStatusChanged';

interface RawLeadCreatedPayload {
  readonly lead: LeadDto;
}

interface RawLeadStatusChangedPayload {
  readonly leadId: string;
  readonly status: string;
}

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

    // O hub é mapeado na raiz do host .NET (Program.cs: app.MapHub<LeadsHub>("/hubs/leads")), fora
    // do prefixo /api usado pelo resto das chamadas REST (mesmo raciocínio de BookingStatusHubService).
    const hubOrigin = this.apiBaseUrl.replace(/\/api\/?$/, '');
    this.connection = new HubConnectionBuilder()
      .withUrl(`${hubOrigin}/hubs/leads`, { withCredentials: true })
      .withAutomaticReconnect()
      .build();

    this.connection.on(
      LEAD_CREATED_HUB_EVENT,
      (payload: RawLeadCreatedPayload) => {
        this.leadCreated$.next({ lead: toLeadModel(payload.lead) });
      },
    );
    this.connection.on(
      LEAD_STATUS_CHANGED_HUB_EVENT,
      (payload: RawLeadStatusChangedPayload) => {
        this.leadStatusChanged$.next({
          leadId: payload.leadId,
          status: fromBackendStatus(payload.status),
        });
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
