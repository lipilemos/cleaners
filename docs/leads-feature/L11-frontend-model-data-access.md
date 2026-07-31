# L11 — Frontend: model + data-access HTTP (`leads/`)

**Repo:** `cleaners` (frontend) · **Prioridade:** P0 · **Depende de:** L10

## Objetivo

Criar o model de domínio `Lead` e o service HTTP `LeadsService`, seguindo exatamente o padrão de três arquivos (`*.model.ts` / `*.dto.ts` / `*.service.ts`) já usado por `bookings`.

## Arquivos a criar

- `libs/shared/models/src/lib/lead.model.ts`
- `libs/shared/data-access/src/lib/leads/lead.dto.ts`
- `libs/shared/data-access/src/lib/leads/leads.service.ts`

## Arquivos a modificar

- `libs/shared/models/src/index.ts` (barrel export)
- `libs/shared/data-access/src/index.ts` (barrel export)

## Especificação técnica

### `lead.model.ts`

```typescript
export type LeadSource = 'landingPage' | 'adSite' | 'form' | 'clientPortal';

export type LeadStatus =
  'new' | 'inConversation' | 'scheduled' | 'converted' | 'lost';

export interface Lead {
  readonly id: string;
  readonly contactName: string;
  readonly contactPhone: string;
  readonly message?: string;
  readonly city?: string;
  readonly source: LeadSource;
  readonly status: LeadStatus;
  readonly bookingId?: string;
  readonly createdAt: string;
}
```

Interface hand-written (sem decorators), `readonly`, forma "de UI" — não confundir com o DTO gerado (`lead.dto.ts`), mesma separação já usada por `Booking`/`BookingDto`.

Barrel export em `libs/shared/models/src/index.ts`: `export * from './lib/lead.model';`.

### `lead.dto.ts`

```typescript
import { components } from '../../generated/api-types'; // ajustar caminho relativo real
import { Lead, LeadSource, LeadStatus } from '@cleaners/models';

export type LeadDto = components['schemas']['LeadDto'];

const SOURCE_MAP: Record<string, LeadSource> = {
  LandingPage: 'landingPage',
  AdSite: 'adSite',
  Form: 'form',
  ClientPortal: 'clientPortal',
};

const STATUS_MAP: Record<string, LeadStatus> = {
  New: 'new',
  InConversation: 'inConversation',
  Scheduled: 'scheduled',
  Converted: 'converted',
  Lost: 'lost',
};

export function toLeadModel(dto: LeadDto): Lead {
  return {
    id: dto.id,
    contactName: dto.contactName,
    contactPhone: dto.contactPhone,
    message: dto.message ?? undefined,
    city: dto.city ?? undefined,
    source: SOURCE_MAP[dto.source],
    status: STATUS_MAP[dto.status],
    bookingId: dto.bookingId ?? undefined,
    createdAt: dto.createdAt,
  };
}
```

Conferir o mapeamento exato de `?? undefined` para campos opcionais olhando `toBookingModel` em `booking.dto.ts` como referência de estilo (inclusive se o projeto usa um helper utilitário para esse tipo de mapa PascalCase→camelCase em vez de um `Record` inline — replicar o que já existir em vez de introduzir um padrão novo).

### `leads.service.ts`

```typescript
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@cleaners/util';
import { Lead, LeadSource, LeadStatus } from '@cleaners/models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LeadDto, toLeadModel } from './lead.dto';

export interface CreateLeadInput {
  readonly contactName: string;
  readonly contactPhone: string;
  readonly message?: string;
  readonly city?: string;
  readonly source: LeadSource;
}

export interface UpdateLeadInput extends CreateLeadInput {
  readonly bookingId?: string;
}

@Injectable({ providedIn: 'root' })
export class LeadsService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  getMine(): Observable<Lead[]> {
    return this.http
      .get<LeadDto[]>(`${this.apiBaseUrl}/leads`)
      .pipe(map((dtos) => dtos.map(toLeadModel)));
  }

  create(input: CreateLeadInput): Observable<Lead> {
    return this.http
      .post<LeadDto>(`${this.apiBaseUrl}/leads`, toRequestBody(input))
      .pipe(map(toLeadModel));
  }

  update(id: string, input: UpdateLeadInput): Observable<Lead> {
    return this.http
      .put<LeadDto>(`${this.apiBaseUrl}/leads/${id}`, toRequestBody(input))
      .pipe(map(toLeadModel));
  }

  updateStatus(id: string, status: LeadStatus): Observable<Lead> {
    return this.http
      .put<LeadDto>(`${this.apiBaseUrl}/leads/${id}/status`, {
        status: toBackendStatus(status),
      })
      .pipe(map(toLeadModel));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/leads/${id}`);
  }
}
```

`toRequestBody`/`toBackendStatus` são helpers privados que fazem o mapeamento inverso de `SOURCE_MAP`/`STATUS_MAP` (camelCase → PascalCase) para montar o corpo enviado ao backend — conferir se `booking.dto.ts`/`bookings.service.ts` já tem um helper equivalente para status e replicar a mesma abordagem em vez de duplicar lógica de mapeamento em dois lugares.

### Barrel exports

`libs/shared/data-access/src/index.ts`: adicionar `export * from './lib/leads/lead.dto';` e `export * from './lib/leads/leads.service';`, na mesma posição alfabética/organizacional dos outros exports por concept-folder.

## Critério de verificação

- `nx build data-access` e `nx build models` (ou `nx affected --target=build`) compilam sem erro, sem `any`.
- Import de `LeadsService`/`Lead`/`toLeadModel` funciona a partir de `@cleaners/data-access`/`@cleaners/models` em qualquer app.
