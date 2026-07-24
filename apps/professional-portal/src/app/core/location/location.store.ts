import { Injectable, computed, inject, signal } from '@angular/core';
import { GeoPoint } from '@cleaners/util';
import { environment } from '../../../environments/environment';
import {
  GeolocationFailure,
  GeolocationService,
} from '../geolocation/geolocation.service';
import { LocationPermissionState } from './location-permission-state';

// Estado global mínimo do professional-portal (CLAUDE.md secao 7): última posição conhecida do
// profissional, usada por incoming-bookings para calcular a distância até o cliente (o backend faz o
// cálculo, este store só guarda a posição usada para chamar BookingsService.getMine). Mesmo padrão do
// client-app (apps/client-app/src/app/core/location/location.store.ts).
@Injectable({ providedIn: 'root' })
export class LocationStore {
  private readonly geolocationService = inject(GeolocationService);

  private readonly _position = signal<GeoPoint | null>(null);
  private readonly _permissionState = signal<LocationPermissionState>('idle');

  readonly position = this._position.asReadonly();
  readonly permissionState = this._permissionState.asReadonly();
  readonly hasPosition = computed(() => this._position() !== null);
  readonly needsManualFallback = computed(() =>
    ['denied', 'unavailable'].includes(this._permissionState()),
  );

  requestCurrentPosition(): void {
    this._permissionState.set('requesting');

    this.geolocationService.getCurrentPosition().subscribe({
      next: (point) => {
        this._position.set(point);
        this._permissionState.set('granted');
      },
      error: (error: unknown) => {
        const reason =
          error instanceof GeolocationFailure ? error.reason : 'unavailable';

        if (environment.defaultTestLocation) {
          this.setManualPosition(environment.defaultTestLocation);
          return;
        }

        this._position.set(null);
        this._permissionState.set(reason);
      },
    });
  }

  // Fallback quando a geolocalização automática é negada/indisponível — sem geocoding real, apenas
  // emite o GeoPoint informado (hoje só usado pelo fallback de dev, ver defaultTestLocation).
  setManualPosition(point: GeoPoint): void {
    this._position.set(point);
    this._permissionState.set('manual');
  }
}
