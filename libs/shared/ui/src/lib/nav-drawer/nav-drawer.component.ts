import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { LanguageSwitcherComponent } from '../language-switcher/language-switcher.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

// Conteúdo do drawer de menu (hambúrguer), compartilhado pelos dois apps — não conhece rotas nem
// sessão específicas de um app: recebe nome/rota de perfil/versão via input() e delega o logout
// para quem monta o shell (App de cada app, que conhece o SessionStore tipado e o Router).
@Component({
  selector: 'app-nav-drawer',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatListModule,
    RouterLink,
    TranslocoPipe,
    LanguageSwitcherComponent,
    ThemeToggleComponent,
  ],
  providers: [provideTranslocoScope('navDrawer')],
  templateUrl: './nav-drawer.component.html',
  styleUrl: './nav-drawer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavDrawerComponent {
  readonly userName = input.required<string>();
  // Opcional: só o client-app tem uma "página inicial" (lista de profissionais) para linkar no
  // drawer hoje (o professional-portal não tem esse conceito) — quando omitido, o item
  // correspondente não é renderizado (ver nav-drawer.component.html).
  readonly homeRoute = input<string>();
  readonly profileRoute = input.required<string>();
  // Opcional: só o client-app tem uma tela de "meus agendamentos" no menu lateral hoje (o
  // professional-portal gerencia pedidos recebidos via portal-toolbar, não pelo drawer) — quando
  // omitido, o item correspondente não é renderizado (ver nav-drawer.component.html).
  readonly bookingsRoute = input<string>();
  // Opcional: só o professional-portal tem uma página de Leads/Contatos para linkar no drawer hoje
  // (o client-app não tem esse conceito) — quando omitido, o item correspondente não é renderizado
  // (ver nav-drawer.component.html).
  readonly leadsRoute = input<string>();
  readonly appVersion = input.required<string>();

  readonly logout = output<void>();
}
