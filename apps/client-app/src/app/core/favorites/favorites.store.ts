import { Injectable, computed, inject, signal } from '@angular/core';
import { FavoritesService } from '@cleaners/data-access';
import { ProfessionalSummary } from '@cleaners/models';

// Estado global mínimo do client-app (CLAUDE.md secao 7, junto de SessionStore/LocationStore):
// profissionais favoritados pelo User logado. Carregado uma vez por sessão (load() é no-op em
// chamadas seguintes) para não refazer o GET a cada navegação entre professionals-list e outras telas.
// Toggle é otimista (atualiza a lista local na hora, desfaz se o backend falhar) — o estado "é
// favorito?" de qualquer card em qualquer lista é sempre resolvido aqui, nunca por um campo vindo de
// GET /api/professionals (ver CLAUDE.md secao 1.3/5.1).
@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  private readonly favoritesService = inject(FavoritesService);

  private readonly _professionals = signal<ProfessionalSummary[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private loaded = false;

  readonly professionals = this._professionals.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly favoriteIds = computed(
    () => new Set(this._professionals().map((professional) => professional.id)),
  );

  load(): void {
    if (this.loaded) {
      return;
    }
    this.loaded = true;

    this._loading.set(true);
    this._error.set(null);

    this.favoritesService.list().subscribe({
      next: (professionals) => {
        this._professionals.set(professionals);
        this._loading.set(false);
      },
      error: () => {
        this.loaded = false;
        this._error.set('professionalsList.favoritesLoadError');
        this._loading.set(false);
      },
    });
  }

  isFavorite(professionalId: string): boolean {
    return this.favoriteIds().has(professionalId);
  }

  // `professional` (não só o id) é necessário para inserir na lista local ao favoritar a partir de um
  // card que não veio da própria lista de favoritos (ex.: seção "Perto de você").
  toggle(professional: ProfessionalSummary): void {
    const wasFavorite = this.isFavorite(professional.id);
    const previous = this._professionals();

    if (wasFavorite) {
      this._professionals.set(previous.filter((p) => p.id !== professional.id));
      this.favoritesService.remove(professional.id).subscribe({
        error: () => this._professionals.set(previous),
      });
    } else {
      this._professionals.set([...previous, professional]);
      this.favoritesService.add(professional.id).subscribe({
        error: () => this._professionals.set(previous),
      });
    }
  }
}
