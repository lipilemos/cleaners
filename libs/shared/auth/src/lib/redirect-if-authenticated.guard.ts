import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionAccountType } from './session-account';
import { SessionStore } from './session.store';

// Guard inverso a createAuthGuard: impede que um usuário já autenticado veja a tela de login de
// novo (ex.: acesso manual a /login com sessão ainda válida) — redireciona para a home do app.
// homePath é passado por cada app (client-app -> /professionals, professional-portal -> /availability).
// expectedAccountType evita redirecionar para a home quando a sessão válida é do OUTRO tipo de conta
// (mesmo motivo de createAuthGuard) — nesse caso a tela de login é exibida normalmente, permitindo logar
// com a conta certa para este app.
export function createRedirectIfAuthenticatedGuard(
  homePath: string,
  expectedAccountType: SessionAccountType,
): CanActivateFn {
  return () => {
    const sessionStore = inject(SessionStore);
    const router = inject(Router);

    if (
      sessionStore.isAuthenticated() &&
      sessionStore.account()?.accountType === expectedAccountType
    ) {
      return router.parseUrl(homePath);
    }

    return true;
  };
}
