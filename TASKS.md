# CleanersApp — Plano de Tarefas (Frontend)

Tarefas do monorepo Nx/Angular (`apps/client-app`, `apps/professional-portal`, `libs/shared/*`), ordenadas por execução. Prioridade: **P0** (bloqueante, sem isso nada mais funciona) → **P2** (pode esperar). "Depende de" lista os IDs que precisam estar concluídos antes.

O backend (.NET) tem seu próprio plano e repositório — ver referência na seção 1.1 do [CLAUDE.md](CLAUDE.md). Tarefas marcadas com 🔗 **API** precisam do endpoint correspondente já existir (ou de um mock/stub) para serem finalizadas ponta a ponta.

## Fase 0 — Fundação do workspace

| ID  | Tarefa                                                                                                                            | Prioridade | Depende de |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| T01 | Criar workspace Nx (`npx create-nx-workspace`) com os dois apps (`client-app`, `professional-portal`) e preset Angular standalone | P0         | —          |
| T02 | Configurar libs vazias com tags corretas: `libs/shared/{ui,data-access,models,auth,util,i18n}` (skill `nx-workspace-standards`)   | P0         | T01        |
| T03 | Configurar ESLint (module boundaries por tag), Prettier, Husky + lint-staged, commitlint (Conventional Commits)                   | P0         | T01        |
| T04 | Configurar tema Angular Material central + integração SCSS (skill `angular-material-ui`)                                          | P0         | T01        |
| T05 | Configurar Transloco (`libs/shared/i18n`) com `pt-BR`/`en`/`es` e `LanguageStore` base (skill `i18n-multi-language`)              | P0         | T02        |
| T06 | Configurar pipeline mínimo de CI (lint + test dos afetados via `nx affected`)                                                     | P1         | T03        |
| T07 | Gerar tipos TypeScript a partir do OpenAPI da API .NET (script `api-types:generate`) — 🔗 **API** expõe `/openapi/v1.json`        | ✅         | T01        |

## Fase 1 — Modelos e camada de dados compartilhada

| ID  | Tarefa                                                                                                                                   | Prioridade | Depende de |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| T08 | Definir interfaces de domínio em `libs/shared/models`: `User`, `Professional`, `Service`, `Review`, `Booking`                            | P0         | T02        |
| T09 | `SessionStore` em `libs/shared/auth` (bootstrap via `GET /me`, signals) — 🔗 **API** `/me`, `/login`, `/logout`                          | P0         | T08        |
| T10 | Interceptors `core/interceptors`: `credentials.interceptor.ts`, `csrf.interceptor.ts`, `error.interceptor.ts` (replicados nos dois apps) | P0         | T09        |
| T11 | `ProfessionalsService` em `libs/shared/data-access` — 🔗 **API** `GET /professionals?lat&lng`                                            | P0         | T07, T08   |
| T12 | `ReviewsService` em `libs/shared/data-access` — 🔗 **API** `GET/POST /reviews`                                                           | ✅         | T07, T08   |
| T13 | `BookingsService` em `libs/shared/data-access` — 🔗 **API** `GET/POST /bookings`                                                         | ✅         | T07, T08   |
| T14 | `CalendarMcpService` em `libs/shared/data-access` (conexão de agenda, disponibilidade) — 🔗 **API** endpoints MCP                        | ✅         | T07, T08   |

## Fase 2 — Design system compartilhado (`libs/shared/ui`)

| ID  | Tarefa                                                                                                                                   | Prioridade | Depende de |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| T15 | Componente `star-rating` genérico (exibição + input), nota derivada de `reviews[]` (skill `star-rating-reviews`)                         | P0         | T04, T08   |
| T16 | Componente `professional-card` (foto, serviços, nota, distância, selo) — recebe ViewModel via `input()` (skill `professional-list-card`) | P0         | T04, T15   |
| T17 | Componentes de formulário reutilizáveis (wrappers `MatFormField` para endereço/telefone/etc.)                                            | P1         | T04        |

## Fase 3 — Autenticação e sessão (ambos os apps)

| ID   | Tarefa                                                                                                                                                                                                                                                                                                            | Prioridade | Depende de |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| T18  | Tela de login `client-app` (usuário) — 🔗 **API** `/login`                                                                                                                                                                                                                                                        | P0         | T09, T10   |
| T19  | Tela de login `professional-portal` (profissional, login separado) — 🔗 **API** `/login` (escopo profissional)                                                                                                                                                                                                    | P0         | T09, T10   |
| T20  | Guards de rota autenticadas em `libs/shared/auth` (redirect se `/me` falhar)                                                                                                                                                                                                                                      | P0         | T18, T19   |
| T20b | Tela de criar conta em `client-app` (User) e `professional-portal` (Professional) — `RegisterFormComponent` compartilhado (`libs/shared/ui`), `SessionStore.register()`, endpoint por app via `REGISTER_PATH` (`register` / `professional-register`) — 🔗 **API** `POST /register`, `POST /professional-register` | ✅         | T18, T19   |

## Fase 4 — `client-app`: fluxo principal do usuário

| ID  | Tarefa                                                                                                                                                                                                                                                   | Prioridade | Depende de     |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------------- |
| T21 | Feature `professionals-list`: busca por geolocalização + fallback manual de endereço, ordenação por proximidade                                                                                                                                          | P0         | T11, T16, T20  |
| T22 | Feature `professional-detail`: perfil, serviços, lista de avaliações — `GET /professionals/{id}` retorna `ProfessionalDetailDto` com `reviews[]` embutidas (não depende mais de `ReviewsService`/T12 para esta tela)                                     | ✅         | T11, T15       |
| T23 | Feature `booking` (cliente): consulta disponibilidade e cria `Booking` (skill `google-calendar-mcp-scheduling`) — visita de estimativa gratuita, sem seleção de `Service` (decisão registrada, ver CLAUDE.md 5.3)                                        | ✅         | T13, T14, T22  |
| T24 | Feature `reviews` (cliente): avaliar profissional após serviço concluído — botão "Avaliar" em `my-bookings` só aparece quando `booking.status === 'completed' && !booking.hasReview` (evita segunda avaliação do mesmo `Booking`, 409 do backend)        | ✅         | T12, T23, T28b |
| T25 | Feature `user-profile`: cadastro/edição de dados de contato (telefone, endereço) + upload de foto de perfil (`AvatarUploadComponent`, `libs/shared/ui`) — atenção a dados sensíveis (seção 5.4) — 🔗 **API** `GET/PUT /users/me`, `POST /users/me/photo` | ✅         | T20            |
| T26 | Atualização em tempo real do status de `Booking` via SignalR no `client-app`                                                                                                                                                                             | ✅         | T23            |

## Fase 5 — `professional-portal`: fluxo do profissional

| ID   | Tarefa                                                                                                                                                                                                    | Prioridade | Depende de |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| T27  | Feature `availability`: conectar Google Agenda + definir regras de disponibilidade (agente `calendar-mcp-integrator`)                                                                                     | ✅         | T14, T20   |
| T28  | Feature `incoming-bookings`: listar, aceitar/recusar agendamentos                                                                                                                                         | ✅         | T13, T27   |
| T28b | Ação "Marcar como concluído" em `incoming-bookings`/`BookingCardComponent` (só visível para `Booking` `confirmed`) — `CalendarMcpService.completeBooking` — 🔗 **API** `POST /api/bookings/{id}/complete` | ✅         | T28        |
| T29  | Disparo de contato pós-confirmação (telefone do `User`, nunca exposto antes) — 🔗 **API** `BookingDto.customerContact`, condicional a `Confirmed`/`Completed`                                             | ✅         | T28        |
| T30  | Feature `reviews-received`: histórico de avaliações recebidas                                                                                                                                             | ✅         | T12, T20   |
| T31  | Feature `professional-profile`: gerenciar serviços oferecidos (`Service[]`) — 🔗 **API** `GET /professionals/me`, `POST/PUT/DELETE /professionals/me/services`                                            | ✅         | T20        |
| T32  | Atualização em tempo real de novos pedidos de agendamento via SignalR no `professional-portal`                                                                                                            | ✅         | T28        |

## Fase 6 — Qualidade, PWA e acessibilidade

| ID  | Tarefa                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Prioridade | Depende de         |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------ |
| T33 | Testes unitários para lógica não trivial (distância, média de estrelas, regras de agendamento)                                                                                                                                                                                                                                                                                                                                                                                | P0         | T21, T23, T27, T28 |
| T34 | Configurar PWA do `client-app` (manifest, service worker, shell offline) (skill `pwa-shell-and-offline`)                                                                                                                                                                                                                                                                                                                                                                      | P2         | T21                |
| T35 | Auditoria de acessibilidade WCAG AA nos cards e no fluxo de agendamento                                                                                                                                                                                                                                                                                                                                                                                                       | P1         | T21, T23           |
| T36 | E2E críticos (Playwright/Cypress): login → lista → agendamento; login profissional → aceitar agendamento                                                                                                                                                                                                                                                                                                                                                                      | P1         | T23, T28           |
| T37 | Revisão final com `/review-angular` e `angular-code-reviewer` antes de cada release                                                                                                                                                                                                                                                                                                                                                                                           | P0         | contínuo           |
| T38 | Justificativa obrigatória ao recusar/cancelar um `Booking`: dialog compartilhado `CancelReasonDialogComponent` (`libs/shared/ui`), usado por `incoming-bookings` (recusar/cancelar) e `my-bookings` (cancelar), motivo exibido no card do Histórico — 🔗 **API** `CancelBookingRequestDto`/`BookingDto.cancellationReason`                                                                                                                                                    | ✅         | T28                |
| T39 | Favoritar profissional (`client-app` apenas): estrela no `professional-card` (`libs/shared/ui`, `ProfessionalCardViewModel.isFavorite`) + `FavoritesStore` (`apps/client-app/core/favorites`, toggle otimista) + segunda aba "Seus favoritos" em `professionals-list` (`mat-tab-group`, primeira aba é a busca por proximidade/termo já existente), carregada independente da geolocalização — 🔗 **API** `GET/POST /api/favorites`, `DELETE /api/favorites/{professionalId}` | ✅         | T16, T21           |

### Nota de ambiente: `nx serve` (Fase 6)

**Atualização**: `nx serve client-app`/`professional-portal` (dev-server Vite-based do `@angular/build`) hoje funciona normalmente nos dois apps (verificado rodando os dois em paralelo, watch mode, `http://localhost:4200/` e `http://localhost:4201/`) — o crash do otimizador de dependências do Vite descrito abaixo não foi reproduzido nesta sessão; a causa raiz pode ter sido corrigida por uma atualização de dependência ou não se aplicava mais a este estado do workspace. Mantendo o histórico do problema original caso volte a ocorrer:

> O otimizador de dependências do Vite tentava resolver `@cleaners/*` (libs symlinked em `node_modules/@cleaners/*` via npm workspaces) como pacotes npm reais e falhava em imports relativos sem extensão (`./lib/foo`) — isso não acontecia no `build` de produção nem nos testes (Vitest), que resolvem essas libs de outra forma. Se voltar a acontecer, considerar pré-compilar as libs (`ng-packagr`/tsc build real com dist) em vez de consumi-las como TS fonte via symlink; `nx build <app>` (produção) + `nx run <app>:serve-static` continuam funcionando como alternativa e são usados pelos specs e2e (`apps/*-e2e/playwright.config.mts`, configuração de build `e2e` com `environment.e2e.ts` para evitar CORS).

**Gotcha de porta corrigido**: o target `serve` de `professional-portal` não tinha uma porta própria configurada (só o `serve-static` tinha `port: 4201`) — rodar `nx serve professional-portal` sozinho caía no default do Angular (4200) e colidia com `client-app` se os dois estivessem de pé ao mesmo tempo. Corrigido adicionando `options.port: 4201` ao target `serve` em `apps/professional-portal/project.json` (mesmo valor já usado pelo `serve-static`); `client-app` não precisou de ajuste porque já é o único a usar o default 4200 implicitamente.

## Ordem sugerida de execução

```
T01 → T02 → (T03, T04, T05, T07 em paralelo) → T06
T08 → T09 → T10
T07 + T08 → T11, T12, T13, T14
T04 + T08 → T15 → T16, T17
T09+T10 → T18, T19 → T20
T20 + T11 + T16 → T21 → T22 → T23
T16, T21 → T39
T20 → T25
T23 → T26
T14 + T20 → T27 → T28 → T29
T28 → T28b → T24
T20 → T30, T31
T28 → T32
(T21, T23, T27, T28) → T33 → T37
T21 → T34
(T21, T23) → T35
(T23, T28) → T36
```

Itens marcados 🔗 **API** bloqueiam a finalização ponta a ponta, mas a tarefa de frontend pode começar em paralelo com mocks/stubs enquanto o backend correspondente é implementado no repositório `cleaners-api` (ver [CLAUDE.md](CLAUDE.md) seção 1.1).
