import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { StarRatingComponent } from '../star-rating/star-rating.component';
import { ProfessionalCardViewModel } from './professional-card.view-model';

// Puro e apresentacional: sem HTTP, sem geolocalização, sem conhecimento de Professional/Review —
// só o ViewModel. Reaproveitado por client-app (lista/perfil) e professional-portal (pré-visualização do próprio perfil).
@Component({
  selector: 'app-professional-card',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    TranslocoPipe,
    StarRatingComponent,
  ],
  providers: [provideTranslocoScope('professionalCard')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './professional-card.component.html',
  styleUrl: './professional-card.component.scss',
})
export class ProfessionalCardComponent {
  readonly professional = input.required<ProfessionalCardViewModel>();

  // Emitido só pelo clique na estrela — nunca pelo card inteiro (esse já navega ao detalhe via o
  // <button> que envolve <app-professional-card> em professionals-list.component.html).
  readonly favoriteToggle = output<void>();

  // O card fica dentro de um <button> de navegação no container (professionals-list) — sem
  // stopPropagation, clicar na estrela também dispararia a navegação para o detalhe.
  protected toggleFavorite(event: MouseEvent): void {
    event.stopPropagation();
    this.favoriteToggle.emit();
  }
}
