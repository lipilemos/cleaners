export type SessionAccountType = 'User' | 'Professional';

// Forma mínima comum ao /me de qualquer um dos dois apps.
// client-app tipa como User, professional-portal tipa como Professional (ambos de @cleaners/models).
export interface SessionAccount {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  // Sempre devolvido pelo backend (login/registro/GET me) — client-app e professional-portal chamam a
  // MESMA origem de API, então o cookie de sessão não é isolado por app (cookies não são escopados por
  // porta). createAuthGuard usa este campo para rejeitar uma sessão válida do OUTRO tipo de conta em vez
  // de tratar "sessão existe" como suficiente (CLAUDE.md 1.2: sem SSO entre os dois apps).
  // Opcional aqui só porque User/ProfessionalAccount (@cleaners/models) também são reaproveitados pelas
  // features de perfil (user-profile/professional-profile), cujos DTOs não carregam account_type — nas
  // respostas reais de login/registro/me (as que alimentam SessionStore) ele sempre vem preenchido.
  readonly accountType?: SessionAccountType;
}

export type SessionStatus =
  'idle' | 'loading' | 'authenticated' | 'unauthenticated';
