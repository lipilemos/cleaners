import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@cleaners/util';
import { Lead, LeadSource, LeadStatus } from '@cleaners/models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  LeadDto,
  toBackendSource,
  toBackendStatus,
  toLeadModel,
} from './lead.dto';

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
      .post<LeadDto>(`${this.apiBaseUrl}/leads`, this.toRequestBody(input))
      .pipe(map(toLeadModel));
  }

  update(id: string, input: UpdateLeadInput): Observable<Lead> {
    return this.http
      .put<LeadDto>(`${this.apiBaseUrl}/leads/${id}`, {
        ...this.toRequestBody(input),
        bookingId: input.bookingId ?? null,
      })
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

  scheduleVisit(
    leadId: string,
    input: { startAt: string; endAt: string },
  ): Observable<Lead> {
    return this.http
      .post<LeadDto>(`${this.apiBaseUrl}/leads/${leadId}/schedule`, input)
      .pipe(map(toLeadModel));
  }

  private toRequestBody(input: CreateLeadInput) {
    return {
      contactName: input.contactName,
      contactPhone: input.contactPhone,
      message: input.message ?? null,
      city: input.city ?? null,
      source: toBackendSource(input.source),
    };
  }
}
