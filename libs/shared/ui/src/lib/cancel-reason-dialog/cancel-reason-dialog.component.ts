import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { FormFieldErrorComponent } from '../form-field-error/form-field-error.component';

// Dialog compartilhado (MatDialog) por incoming-bookings (professional-portal, "Recusar"/"Cancelar") e
// my-bookings (client-app, "Cancelar agendamento") — recusar ou cancelar um Booking sempre exige uma
// justificativa (CLAUDE.md, decisão de produto), registrada em Booking.CancellationReason. Fecha com o
// motivo já tratado (trim), ou `undefined` se o usuário desistir — o componente pai decide se chama o
// store, este dialog não conhece nem store nem faz HTTP (mesmo padrão de EditServiceDialogComponent).
@Component({
  selector: 'app-cancel-reason-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    FormFieldErrorComponent,
    TranslocoPipe,
  ],
  providers: [provideTranslocoScope('cancelReasonDialog')],
  templateUrl: './cancel-reason-dialog.component.html',
  styleUrl: './cancel-reason-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CancelReasonDialogComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly dialogRef =
    inject<MatDialogRef<CancelReasonDialogComponent, string | undefined>>(
      MatDialogRef,
    );

  protected readonly form = this.formBuilder.nonNullable.group({
    reason: ['', [Validators.required, Validators.maxLength(500)]],
  });

  protected confirm(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.getRawValue().reason.trim());
  }

  protected cancel(): void {
    this.dialogRef.close(undefined);
  }
}
