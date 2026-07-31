# CleanersApp — Plano de Tarefas (Frontend)

Tarefas do monorepo Nx/Angular (`apps/client-app`, `apps/professional-portal`, `libs/shared/*`), ordenadas por execução. Prioridade: **P0** (bloqueante, sem isso nada mais funciona) → **P2** (pode esperar). "Depende de" lista os IDs que precisam estar concluídos antes.

O backend (.NET) tem seu próprio plano e repositório — ver referência na seção 1.1 do [CLAUDE.md](CLAUDE.md). Tarefas marcadas com 🔗 **API** precisam do endpoint correspondente já existir (ou de um mock/stub) para serem finalizadas ponta a ponta.

## Fase 0 — Fundação do workspace

| ID  | Tarefa                                                                                                                                                        | Prioridade | Depende de |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| T01 | Criar workspace Nx (`npx create-nx-workspace`) com os dois apps (`client-app`, `professional-portal`) e preset Angular standalone                             | P0         | —          |
| T02 | Configurar libs vazias com tags corretas: `libs/shared/{ui,data-access,models,auth,util,i18n}` (skill `nx-workspace-standards`)                               | P0         | T01        |
| T04 | Configurar tema Angular Material central + integração SCSS (skill `angular-material-ui`)                                                                      | P0         | T01        |
| T05 | Configurar Transloco (`libs/shared/i18n`) com `pt-BR`/`en`/`es` e `LanguageStore` base (skill `i18n-multi-language`)                                          | P0         | T02        |
| T06 | Configurar pipeline mínimo de CI (`format:check` + `build` dos afetados via `nx affected` — sem `lint`/ESLint, sem `test` de frontend, ver CLAUDE.md seção 2) | ✅         | T01        |
| T07 | Gerar tipos TypeScript a partir do OpenAPI da API .NET (script `api-types:generate`) — 🔗 **API** expõe `/openapi/v1.json`                                    | ✅         | T01        |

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

| ID  | Tarefa                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Prioridade | Depende de |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ---------- |
| T34 | Configurar PWA do `client-app` (manifest, service worker, shell offline) (skill `pwa-shell-and-offline`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | P2         | T21        |
| T35 | Auditoria de acessibilidade WCAG AA nos cards e no fluxo de agendamento — corrigido: `<button>` aninhado dentro de `<button>` em `professionals-list` (o wrapper de navegação do card envolvia o botão de favoritar, HTML inválido — conteúdo interativo não pode ter descendente interativo — e quebrava o favorito para leitor de tela/teclado); trocado por `<div role="link" tabindex="0">` com `(keydown.enter)`. `<html lang>` (`apps/*/src/index.html`) ficava travado em `pt-BR` mesmo trocando de idioma em runtime (WCAG 3.1.1); `LanguageStore.setLanguage`/constructor agora sincroniza `document.documentElement.lang`. `professional-card`, `star-rating` (`role="img"`/`radiogroup` já corretos), `professional-detail`, `booking` (slots/calendário com `aria-label`, `role="alert"`/`status`) e `my-bookings` revisados sem achados adicionais — indicador visual de "dia com horário disponível" no `mat-calendar` de `booking` é só uma bolinha colorida (sem texto alternativo por célula), mas fica em zona cinzenta de WCAG 1.4.1: selecionar qualquer dia sempre revela o texto real via o painel lateral, então não é a única forma de descobrir a informação — não corrigido nesta rodada (exigiria customizar o template interno do `MatCalendarBody`, alto esforço/fragilidade para o ganho). | ✅         | T21, T23   |
| T37 | Revisão final com `/review-angular` e `angular-code-reviewer` antes de cada release                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | P0         | contínuo   |
| T38 | Justificativa obrigatória ao recusar/cancelar um `Booking`: dialog compartilhado `CancelReasonDialogComponent` (`libs/shared/ui`), usado por `incoming-bookings` (recusar/cancelar) e `my-bookings` (cancelar), motivo exibido no card do Histórico — 🔗 **API** `CancelBookingRequestDto`/`BookingDto.cancellationReason`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | ✅         | T28        |
| T39 | Favoritar profissional (`client-app` apenas): estrela no `professional-card` (`libs/shared/ui`, `ProfessionalCardViewModel.isFavorite`) + `FavoritesStore` (`apps/client-app/core/favorites`, toggle otimista) + segunda aba "Seus favoritos" em `professionals-list` (`mat-tab-group`, primeira aba é a busca por proximidade/termo já existente), carregada independente da geolocalização — 🔗 **API** `GET/POST /api/favorites`, `DELETE /api/favorites/{professionalId}`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | ✅         | T16, T21   |
| T40 | Feature `leads`: quadro Kanban de contatos do profissional (landing page/site de anúncios/formulário/portal do usuário) — `LeadsStore` (`apps/professional-portal/src/app/features/leads/leads.store.ts`), 5 colunas (Novo/Em conversa/Agendado/Convertido/Perdido) via `@angular/cdk/drag-drop`, atualização em tempo real via `/hubs/leads` (mesmo padrão de `BookingsHub`, preparado para um futuro perfil de administrador de agência) — 🔗 **API** `GET/POST /api/leads`, `PUT /api/leads/{id}`, `PUT /api/leads/{id}/status`, `DELETE /api/leads/{id}`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | ✅         | T20        |

### Nota de ambiente: `nx serve` (Fase 6)

**Atualização**: `nx serve client-app`/`professional-portal` (dev-server Vite-based do `@angular/build`) hoje funciona normalmente nos dois apps (verificado rodando os dois em paralelo, watch mode, `http://localhost:4200/` e `http://localhost:4201/`) — o crash do otimizador de dependências do Vite descrito abaixo não foi reproduzido nesta sessão; a causa raiz pode ter sido corrigida por uma atualização de dependência ou não se aplicava mais a este estado do workspace. Mantendo o histórico do problema original caso volte a ocorrer:

> O otimizador de dependências do Vite tentava resolver `@cleaners/*` (libs symlinked em `node_modules/@cleaners/*` via npm workspaces) como pacotes npm reais e falhava em imports relativos sem extensão (`./lib/foo`) — isso não acontecia no `build` de produção nem nos testes (Vitest), que resolvem essas libs de outra forma. Se voltar a acontecer, considerar pré-compilar as libs (`ng-packagr`/tsc build real com dist) em vez de consumi-las como TS fonte via symlink; `nx build <app>` (produção) + `nx run <app>:serve-static` continuam funcionando como alternativa.

**Gotcha de porta corrigido**: o target `serve` de `professional-portal` não tinha uma porta própria configurada (só o `serve-static` tinha `port: 4201`) — rodar `nx serve professional-portal` sozinho caía no default do Angular (4200) e colidia com `client-app` se os dois estivessem de pé ao mesmo tempo. Corrigido adicionando `options.port: 4201` ao target `serve` em `apps/professional-portal/project.json` (mesmo valor já usado pelo `serve-static`); `client-app` não precisou de ajuste porque já é o único a usar o default 4200 implicitamente.

## Fase 7 — Sugestões de features para o lançamento (piloto restrito)

Fase proposta em sessão de brainstorm de lançamento, não implementada ainda. Escopo assumido: **piloto restrito** (uma cidade/região, profissionais curados manualmente) — isso reduz a urgência de mecanismos automatizados pesados (verificação de documento, disputa/reembolso formal) e favorece features que reaproveitam o que já existe com esforço mínimo. Organizada em 4 dimensões: confiança/segurança, redução de fricção, crescimento/aquisição, monetização.

| ID  | Tarefa                                                                                                                                                                                                                                                               | Prioridade | Depende de |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| T40 | Termos de uso + política de privacidade + consentimento LGPD no cadastro (`client-app` e `professional-portal`) — exigência legal mínima dado que o app coleta telefone, endereço, geolocalização e foto                                                             | P0         | T20b       |
| T41 | Selo "Verificado" no `professional-card`/`professional-detail` — só exibição (reaproveita o padrão visual já usado para `isFeatured`), sem fluxo de verificação automatizado ainda; sinaliza a curadoria manual do piloto                                            | P0         | T16, T22   |
| T42 | Canal simples de denúncia/suporte a partir de um `Booking` ("Preciso de ajuda"/"Reportar problema") — v1 só dispara e-mail/webhook para o time, sem sistema de ticket completo                                                                                       | P0         | T23, T28   |
| T43 | _(reservado)_ Verificação automatizada de documento do profissional — só se o piloto validar necessidade além da curadoria manual                                                                                                                                    | P2         | T41        |
| T44 | Onboarding curto explicando a "visita de estimativa gratuita" (agendar sem preço fechado, combinado pessoalmente depois) — mini-tour/tela no primeiro acesso ao `booking`                                                                                            | P0         | T23        |
| T45 | Filtro por tipo de serviço na listagem `professionals-list` (hoje a busca é só por nome/cidade, `GET /professionals?search`) — 🔗 **API** precisa de campo de categoria em `Service`/`ProfessionalSummaryDto`                                                        | P1         | T21        |
| T46 | Reagendar um `Booking` (propor novo horário sem cancelar) em vez de só cancelar+recriar — 🔗 **API** novo endpoint de reschedule                                                                                                                                     | P1         | T23, T38   |
| T47 | "Agendar novamente" a partir do histórico (`my-bookings`) — pré-preenche um novo agendamento com o mesmo profissional                                                                                                                                                | P1         | T23        |
| T48 | Notificações push formais (Web Push) para confirmação/cancelamento/lembrete de visita quando o app está fechado — hoje só há tempo real via SignalR com o app aberto; aproveita o esqueleto de PWA já iniciado (`core/pwa/`, T34)                                    | P0         | T34        |
| T49 | Compartilhar perfil do profissional (deep link, pensado para WhatsApp) — hoje não há um jeito fácil de indicar um profissional específico                                                                                                                            | P1         | T22        |
| T50 | Programa de indicação simples (código de convite entre usuários/clientes) para crescimento orgânico durante o piloto                                                                                                                                                 | P2         | T20b       |
| T51 | Vender "Profissional em destaque" como produto — `Professional.IsFeatured` **já existe** no backend e já influencia a ordenação; para o piloto, vender como combinado comercial manual (sem gateway de pagamento) é monetização com esforço quase zero de engenharia | P0         | T16, T21   |
| T52 | Monetização avançada pós-piloto (pagamento in-app, taxa por agendamento confirmado, ou assinatura para profissionais) — só faz sentido depois do piloto validar demanda, dado que o preço da visita hoje é combinado pessoalmente                                    | P2         | T51        |

## Ordem sugerida de execução

```
T01 → T02 → (T04, T05, T07 em paralelo) → T06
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
T21 → T34
(T21, T23) → T35
```

Fase 7 (proposta, sugestões de lançamento — ver seção acima):

```
T20b → T40
T16, T22 → T41
T23, T28 → T42
T41 → T43
T23 → T44
T21 → T45
T23, T38 → T46
T23 → T47
T34 → T48
T22 → T49
T20b → T50
T16, T21 → T51
T51 → T52
```

Itens marcados 🔗 **API** bloqueiam a finalização ponta a ponta, mas a tarefa de frontend pode começar em paralelo com mocks/stubs enquanto o backend correspondente é implementado no repositório `cleaners-api` (ver [CLAUDE.md](CLAUDE.md) seção 1.1).
