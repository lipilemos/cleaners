# L14 — Frontend: `LeadCardComponent`

**Repo:** `cleaners` (frontend) · **Prioridade:** P0 · **Depende de:** L13

## Objetivo

Componente de card individual do quadro Kanban, app-local (só usado pelo `professional-portal`), mesmo esqueleto de `BookingCardComponent`.

## Arquivos a criar

- `apps/professional-portal/src/app/features/leads/lead-card/lead-card.component.ts`
- `apps/professional-portal/src/app/features/leads/lead-card/lead-card.component.html`
- `apps/professional-portal/src/app/features/leads/lead-card/lead-card.component.scss`

## Especificação técnica

### `lead-card.component.ts`

Mirror direto de `booking-card.component.ts` (`apps/professional-portal/src/app/features/incoming-bookings/booking-card/booking-card.component.ts`):

```typescript
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Lead } from '@cleaners/models';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-lead-card',
  standalone: true,
  imports: [
    DragDropModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    TranslocoPipe,
  ],
  templateUrl: './lead-card.component.html',
  styleUrl: './lead-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadCardComponent {
  readonly lead = input.required<Lead>();
  readonly processing = input(false);

  readonly edit = output<void>();
  readonly delete = output<void>();

  // Mesmo raciocínio de BookingCardComponent.telHref (CLAUDE.md secao 5.4): nunca logar o telefone,
  // só montar o href `tel:` tratado pelo próprio navegador/dispositivo.
  protected telHref(phone: string): string {
    return `tel:${phone.replace(/\D/g, '')}`;
  }

  protected sourceKey(source: Lead['source']): string {
    return `leads.source.${source}`;
  }
}
```

`DragDropModule` é importado **no card**, não só no componente pai — `cdkDrag` é aplicado na tag `<app-lead-card>` de dentro do template de `LeadsComponent` (L16), então o import de `DragDropModule` mora onde a diretiva `cdkDrag` é de fato usada no template (a decidir durante a implementação se `cdkDrag` fica no host do `<app-lead-card>` em `leads.component.html`, caso em que o import migra pra lá — replicar o que fizer mais sentido, mas manter consistente).

### `lead-card.component.html`

`mat-card` mostrando: `contactName`, link `tel:` de `contactPhone` (texto do telefone visível + `telHref()` no `href`), `city` (se presente), badge/chip com o texto traduzido de `source` (via `sourceKey()` + `transloco`), trecho de `message` (se presente, truncado ou com `line-clamp` via CSS), indicador visual se `bookingId` está preenchido (ex.: ícone de "vinculado a um agendamento"), botão de editar (`(click)="edit.emit()"`) e de excluir (`(click)="delete.emit()"`), desabilitados/com spinner quando `processing()` é `true`. Sem `*ngIf`/`*ngFor` — usar `@if`.

### `lead-card.component.scss`

Estilo mínimo do card — largura consistente para caber nas colunas do quadro (L16), sem lógica.

## Critério de verificação

- `nx build professional-portal` compila.
- Renderização visual só é conferível de ponta a ponta depois de L16 (o card precisa estar dentro do quadro pra ser visto) — aqui o critério é o componente compilar isoladamente e não conter nenhum texto hardcoded (toda label vem de `transloco`, mesmo que as chaves ainda não existam até L18 — nesse meio-tempo o texto aparece como a própria chave não traduzida, o que é esperado até L18 rodar).
