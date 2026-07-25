import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ProfessionalSummary } from '@cleaners/models';
import { API_BASE_URL } from '@cleaners/util';
import { Observable, map } from 'rxjs';
import { FavoriteProfessionalRequest } from './favorite.dto';
import {
  ProfessionalSummaryDto,
  toProfessionalSummary,
} from '../professionals/professional.dto';

// Só o User favorita (CLAUDE.md secao 1.1/5.1) — endpoints exigem account_type=User no backend.
// GET/POST/DELETE idempotentes (favoritar/desfavoritar de novo não dá erro, ver FavoriteService no
// cleaners-api); o Angular nunca decide "é favorito?" sozinho a partir de outro endpoint — sempre
// reflete o que GET /api/favorites devolveu (ver FavoritesStore, apps/client-app/core/favorites).
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  list(): Observable<ProfessionalSummary[]> {
    return this.http
      .get<ProfessionalSummaryDto[]>(`${this.apiBaseUrl}/favorites`)
      .pipe(map((dtos) => dtos.map(toProfessionalSummary)));
  }

  add(professionalId: string): Observable<void> {
    const request: FavoriteProfessionalRequest = { professionalId };
    return this.http.post<void>(`${this.apiBaseUrl}/favorites`, request);
  }

  remove(professionalId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiBaseUrl}/favorites/${professionalId}`,
    );
  }
}
