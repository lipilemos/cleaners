import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionAccountType } from './session-account';
import { SessionStore } from './session.store';

// loginPath é passado por cada app (rota de login própria e separada entre client-app e professional-portal).
// expectedAccountType é obrigatório: client-app e professional-portal chamam a mesma origem de API, então
// uma sessão válida (cookie httpOnly) logada no OUTRO app também aparece como "autenticada" aqui — sem essa
// checagem, um Professional logado no professional-portal conseguia navegar no client-app como se fosse um
// User (e só descobria o problema numa mutação, ex. POST /api/bookings devolvendo 403). Se a sessão existe
// mas é do tipo errado, ela é limpa localmente (o cookie do servidor continua do outro tipo até um login
// correto sobrescrevê-lo) e o usuário é mandado para o login deste app.
export function createAuthGuard(
  loginPath: string,
  expectedAccountType: SessionAccountType,
): CanActivateFn {
  return () => {
    const sessionStore = inject(SessionStore);
    const router = inject(Router);

    if (
      sessionStore.isAuthenticated() &&
      sessionStore.account()?.accountType === expectedAccountType
    ) {
      return true;
    }

    if (sessionStore.isAuthenticated()) {
      sessionStore.clearSession();
    }

    return router.parseUrl(loginPath);
  };
}
