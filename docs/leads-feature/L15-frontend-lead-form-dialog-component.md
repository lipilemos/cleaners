# L15 — Frontend: `LeadFormDialogComponent`

**Repo:** `cleaners` (frontend) · **Prioridade:** P0 · **Depende de:** L13

## Objetivo

Dialog de criação/edição de um `Lead`, com Reactive Forms tipado, reaproveitando `PhoneInputComponent` (`@cleaners/ui`) em vez de recriar um input de telefone.

## Arquivos a criar

- `apps/professional-portal/src/app/features/leads/lead-form-dialog/lead-form-dialog.component.ts`
- `apps/professional-portal/src/app/features/leads/lead-form-dialog/lead-form-dialog.component.html`
- `apps/professional-portal/src/app/features/leads/lead-form-dialog/lead-form-dialog.component.scss`

## Especificação técnica

### Dados de entrada/saída do dialog

```typescript
export interface LeadFormDialogData {
  readonly mode: 'create' | 'edit';
  readonly lead?: Lead; // presente só em modo 'edit'
  readonly bookingOptions?: Booking[]; // bookings do próprio profissional, só carregado em modo 'edit'
}

export type LeadFormDialogResult = CreateLeadInput | UpdateLeadInput;
```

`MAT_DIALOG_DATA` injeta `LeadFormDialogData`; `MatDialogRef<LeadFormDialogComponent, LeadFormDialogResult>` é fechado com o payload via `dialogRef.close(result)` (ou `close()` sem argumento se o usuário cancelar).

### `lead-form-dialog.component.ts`

```typescript
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PhoneInputComponent } from '@cleaners/ui';
import { LeadSource } from '@cleaners/models';
import { TranslocoPipe } from '@jsverse/transloco';

interface LeadForm {
  contactName: FormControl<string>;
  contactPhone: FormControl<string>;
  message: FormControl<string>;
  city: FormControl<string>;
  source: FormControl<LeadSource | null>;
  bookingId: FormControl<string | null>;
}

@Component({
  selector: 'app-lead-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    PhoneInputComponent,
    TranslocoPipe,
  ],
  templateUrl: './lead-form-dialog.component.html',
  styleUrl: './lead-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadFormDialogComponent {
  private readonly dialogRef = inject(
    MatDialogRef<LeadFormDialogComponent, LeadFormDialogResult>,
  );
  protected readonly data = inject<LeadFormDialogData>(MAT_DIALOG_DATA);

  protected readonly sources: LeadSource[] = [
    'landingPage',
    'adSite',
    'form',
    'clientPortal',
  ];

  protected readonly form = new FormGroup<LeadForm>({
    contactName: new FormControl(this.data.lead?.contactName ?? '', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    contactPhone: new FormControl(this.data.lead?.contactPhone ?? '', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    message: new FormControl(this.data.lead?.message ?? '', {
      nonNullable: true,
    }),
    city: new FormControl(this.data.lead?.city ?? '', { nonNullable: true }),
    source: new FormControl<LeadSource | null>(this.data.lead?.source ?? null, {
      validators: [Validators.required],
    }),
    bookingId: new FormControl<string | null>(
      this.data.lead?.bookingId ?? null,
    ),
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.dialogRef.close({
      contactName: value.contactName,
      contactPhone: value.contactPhone,
      message: value.message || undefined,
      city: value.city || undefined,
      source: value.source as LeadSource,
      ...(this.data.mode === 'edit'
        ? { bookingId: value.bookingId ?? undefined }
        : {}),
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
```

### `lead-form-dialog.component.html`

Reactive form padrão integrado a `MatFormField` (CLAUDE.md seção 4, nunca template-driven):

- `contactName`: `<mat-form-field><input matInput formControlName="contactName" /></mat-form-field>` + `<app-form-field-error>` se o projeto tiver esse componente compartilhado (conferir `libs/shared/ui/src/lib/form-field-error`).
- `contactPhone`: `<app-phone-input formControlName="contactPhone" />` — **não** recriar um input de telefone.
- `message`: `<textarea matInput formControlName="message">`.
- `city`: `<input matInput formControlName="city" />`.
- `source`: `<mat-select formControlName="source">` com um `@for (source of sources; track source)` renderizando `<mat-option [value]="source">{{ 'leads.source.' + source | transloco }}</mat-option>`.
- Bloco condicional (`@if (data.mode === 'edit')`) com `<mat-select formControlName="bookingId">` populado a partir de `data.bookingOptions` (passado pelo componente pai, `LeadsComponent`, que já carrega via `BookingsService.getMine()` antes de abrir o dialog em modo edição — este dialog **não** injeta `BookingsService` diretamente, recebe a lista pronta via `MAT_DIALOG_DATA`, mantendo o dialog burro/apresentacional).
- Botões "Cancelar" (`(click)="cancel()"`) e "Salvar" (`(click)="submit()"`, `type="submit"`), todos os textos via `transloco`, nenhum hardcoded.

## Critério de verificação

- `nx build professional-portal` compila.
- Validação: submeter com `contactName`/`contactPhone`/`source` vazios não fecha o dialog e marca os campos como touched (exibindo erro via `mat-error`/`FormFieldError`).
- Em modo edição, o form já vem pré-preenchido com os valores do `Lead` recebido.
