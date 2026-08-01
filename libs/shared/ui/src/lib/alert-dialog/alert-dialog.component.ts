import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { TranslocoPipe } from '@jsverse/transloco';

export interface AlertDialogData {
  readonly messageKey: string;
}

// Dialog genérico (MatDialog) para uma mensagem que precisa de confirmação explícita do usuário (botão
// OK) em vez de passar despercebida como texto inline — ex.: LeadsStore.actionErrorKey. Não conhece
// domínio nenhum, só uma chave de tradução já resolvível no escopo raiz do app chamador (mesmo padrão
// de ViewModel simples de CLAUDE.md seção 3) — reutilizável pelos dois apps, sem i18n scope próprio.
@Component({
  selector: 'app-alert-dialog',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, TranslocoPipe],
  templateUrl: './alert-dialog.component.html',
  styleUrl: './alert-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertDialogComponent {
  protected readonly data = inject<AlertDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<AlertDialogComponent>);

  protected close(): void {
    this.dialogRef.close();
  }
}
