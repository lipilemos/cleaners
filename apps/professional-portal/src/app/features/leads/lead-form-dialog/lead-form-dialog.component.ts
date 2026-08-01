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
import { CreateLeadInput, UpdateLeadInput } from '@cleaners/data-access';
import { Booking, Lead, LeadSource } from '@cleaners/models';
import { FormFieldErrorComponent, PhoneInputComponent } from '@cleaners/ui';
import { TranslocoPipe } from '@jsverse/transloco';
import { TranslocoDatePipe } from '@jsverse/transloco-locale';

export interface LeadFormDialogData {
  readonly mode: 'create' | 'edit';
  // presente só em modo 'edit'
  readonly lead?: Lead;
  // bookings do próprio profissional, só carregado em modo 'edit' (usado pro select de vínculo)
  readonly bookingOptions?: Booking[];
}

export type LeadFormDialogResult = CreateLeadInput | UpdateLeadInput;

interface LeadForm {
  contactName: FormControl<string>;
  contactPhone: FormControl<string>;
  message: FormControl<string>;
  city: FormControl<string>;
  source: FormControl<LeadSource | null>;
  bookingId: FormControl<string | null>;
}

// Dialog reutilizável (MatDialog, CLAUDE.md secao 2) de criação/edição de um Lead — mesmo papel de
// EditServiceDialogComponent (professional-profile): fecha com o payload pronto para
// LeadsStore.createLead/updateLead, ou undefined se cancelado. Não conhece o store nem faz HTTP.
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
    FormFieldErrorComponent,
    TranslocoDatePipe,
    TranslocoPipe,
  ],
  templateUrl: './lead-form-dialog.component.html',
  styleUrl: './lead-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadFormDialogComponent {
  private readonly dialogRef =
    inject<
      MatDialogRef<LeadFormDialogComponent, LeadFormDialogResult | undefined>
    >(MatDialogRef);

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
    source: new FormControl<LeadSource | null>(
      {
        value: this.data.lead?.source ?? null,
        // canal de origem não é editável após a criação do lead (só a API sabe de onde ele veio)
        disabled: this.data.mode === 'edit',
      },
      { validators: [Validators.required] },
    ),
    bookingId: new FormControl<string | null>(
      this.data.lead?.bookingId ?? null,
    ),
  });

  protected sourceLabelKey(source: LeadSource): string {
    return `leads.source.${source}`;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const result: LeadFormDialogResult = {
      contactName: value.contactName,
      contactPhone: value.contactPhone,
      message: value.message || undefined,
      city: value.city || undefined,
      source: value.source as LeadSource,
      ...(this.data.mode === 'edit'
        ? { bookingId: value.bookingId ?? undefined }
        : {}),
    };
    this.dialogRef.close(result);
  }

  protected cancel(): void {
    this.dialogRef.close(undefined);
  }
}
