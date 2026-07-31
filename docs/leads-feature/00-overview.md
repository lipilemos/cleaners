# Feature: Quadro de Contatos (Leads) do profissional — índice de tasks

Plano de implementação completo em [`C:\Users\liped\.claude\plans\vamos-implementar-uma-nova-cozy-jellyfish.md`](../../../../../.claude/plans/vamos-implementar-uma-nova-cozy-jellyfish.md) (fora deste repositório — caminho local da máquina do usuário). Este diretório detalha cada task individualmente para execução.

**Contexto resumido**: hoje o `Professional` só enxerga demanda que já virou um `Booking`. Esta feature adiciona um novo agregado `Lead` — um contato que chega por landing page, site de anúncios, formulário avulso, ou o próprio portal do usuário — e uma tela no `professional-portal`, acessível pelo menu, onde o profissional gerencia esses contatos num quadro estilo Scrum (Kanban) com 5 colunas. Cada `Lead` já nasce vinculado a um profissional específico (sem fila compartilhada). Construir os pontos de captura reais (landing page/anúncio/form públicos) fica fora de escopo — aqui só existe o quadro de gestão + criação manual pelo profissional.

Duas decisões de escopo que vieram de revisão do plano original (não pular ao implementar):

- **Tempo real desde já** (SignalR, mesmo padrão de `Booking`) — preparação explícita para um futuro perfil de administrador de agência gerenciando vários profissionais.
- **Rename de todos os repositories existentes** (`Ef*Repository` → `*Repository`, sem a sigla `Ef`) — não é só o `LeadRepository` novo, é o backend inteiro.

## Tabela de tasks

| ID  | Título                                                               | Repo                                   | Prioridade | Depende de    | Arquivo                                                                                  |
| --- | -------------------------------------------------------------------- | -------------------------------------- | ---------- | ------------- | ---------------------------------------------------------------------------------------- |
| L01 | Rename dos repositories existentes (`Ef*Repository` → `*Repository`) | cleaners-api                           | P0         | —             | [L01-rename-repositories.md](L01-rename-repositories.md)                                 |
| L02 | Domain: enums `LeadStatus`/`LeadSource` + entidade `Lead`            | cleaners-api                           | P0         | L01           | [L02-domain-lead-entity.md](L02-domain-lead-entity.md)                                   |
| L03 | Persistência: `DbContext` + migração `AddLeads`                      | cleaners-api                           | P0         | L02           | [L03-persistence-dbcontext-migration.md](L03-persistence-dbcontext-migration.md)         |
| L04 | Repository: `ILeadRepository` + `LeadRepository`                     | cleaners-api                           | P0         | L02, L03      | [L04-lead-repository.md](L04-lead-repository.md)                                         |
| L05 | DTOs de `Lead`                                                       | cleaners-api                           | P0         | L02           | [L05-lead-dtos.md](L05-lead-dtos.md)                                                     |
| L06 | SignalR: `LeadsHub` + `ILeadNotifier` + `SignalRLeadNotifier`        | cleaners-api                           | P1         | L05           | [L06-signalr-leads-hub.md](L06-signalr-leads-hub.md)                                     |
| L07 | Service: `ILeadService` + `LeadService`                              | cleaners-api                           | P0         | L04, L05, L06 | [L07-lead-service.md](L07-lead-service.md)                                               |
| L08 | Controller: `LeadsController` + registro DI                          | cleaners-api                           | P0         | L07           | [L08-leads-controller.md](L08-leads-controller.md)                                       |
| L09 | Teste unitário: `LeadServiceTests`                                   | cleaners-api                           | P1         | L07           | [L09-lead-service-tests.md](L09-lead-service-tests.md)                                   |
| L10 | Frontend: regenerar tipos OpenAPI                                    | cleaners (frontend)                    | P0         | L08           | [L10-frontend-regenerate-openapi-types.md](L10-frontend-regenerate-openapi-types.md)     |
| L11 | Frontend: model + data-access HTTP (`leads/`)                        | cleaners (frontend)                    | P0         | L10           | [L11-frontend-model-data-access.md](L11-frontend-model-data-access.md)                   |
| L12 | Frontend: canal SignalR de leads (data-access)                       | cleaners (frontend)                    | P1         | L06, L10      | [L12-frontend-signalr-lead-status-hub.md](L12-frontend-signalr-lead-status-hub.md)       |
| L13 | Frontend: scaffolding da feature (`leads.routes.ts` + `LeadsStore`)  | cleaners (frontend)                    | P0         | L11, L12      | [L13-frontend-feature-scaffolding-store.md](L13-frontend-feature-scaffolding-store.md)   |
| L14 | Frontend: `LeadCardComponent`                                        | cleaners (frontend)                    | P0         | L13           | [L14-frontend-lead-card-component.md](L14-frontend-lead-card-component.md)               |
| L15 | Frontend: `LeadFormDialogComponent`                                  | cleaners (frontend)                    | P0         | L13           | [L15-frontend-lead-form-dialog-component.md](L15-frontend-lead-form-dialog-component.md) |
| L16 | Frontend: `LeadsComponent` (quadro kanban)                           | cleaners (frontend)                    | P0         | L14, L15      | [L16-frontend-leads-component-kanban.md](L16-frontend-leads-component-kanban.md)         |
| L17 | Frontend: menu e rotas                                               | cleaners (frontend)                    | P0         | L16           | [L17-frontend-menu-and-routes.md](L17-frontend-menu-and-routes.md)                       |
| L18 | Frontend: i18n (pt-BR/en/es)                                         | cleaners (frontend)                    | P0         | L16, L17      | [L18-frontend-i18n.md](L18-frontend-i18n.md)                                             |
| L19 | Atualizar `CLAUDE.md` (seção 1.3)                                    | cleaners (frontend, documenta backend) | P0         | L09           | [L19-update-claude-md.md](L19-update-claude-md.md)                                       |
| L20 | Atualizar `TASKS.md`                                                 | cleaners (frontend)                    | P1         | L18           | [L20-update-tasks-md.md](L20-update-tasks-md.md)                                         |

## Ordem de execução recomendada

1. **Backend de ponta a ponta primeiro**: L01 → L02 → L03 → L04 → L05 → L06 → L07 → L08 → L09.
   - Exceção: **L19 (CLAUDE.md) deve ser feita logo após L09**, no mesmo bloco de trabalho do backend — não esperar o frontend inteiro terminar, para o índice do CLAUDE.md nunca ficar desatualizado (regra já registrada do projeto: mudança de estrutura do backend atualiza CLAUDE.md §1.3 na mesma sessão).
2. **Frontend de baixo para cima**: L10 → L11 → L12 → L13 → L14 e L15 (podem ser paralelas entre si, ambas dependem só de L13) → L16 → L17 → L18.
3. **L20 por último** (depende de L18 estar pronto para descrever a feature corretamente em `TASKS.md`).

## Verificação do conjunto completo

Além do critério de verificação específico listado em cada arquivo de task:

1. Backend: `dotnet build` limpo (inclusive depois do rename de L01); migração `AddLeads` aplicada; `dotnet test` no projeto `CleanersApi.Application.Tests` passando (testes antigos inalterados + `LeadServiceTests` novo).
2. Testar os endpoints de `/api/leads` via Scalar (`/scalar/v1`) autenticado como `Professional` (criar, editar, mover status, excluir) e confirmar `403 Forbidden` ao chamar autenticado como `User`.
3. Abrir duas abas logadas como o mesmo profissional e confirmar que criar/mover um lead numa aba reflete na outra via `/hubs/leads`, sem precisar recarregar a página.
4. Frontend: `nx run api-types:generate`, depois `nx serve professional-portal` — logar como profissional, abrir "Contatos" no menu, criar um contato manual em cada um dos 4 canais de origem, arrastar entre as 5 colunas conferindo persistência após reload, editar um card vinculando um `Booking` existente, excluir um card.
5. `nx build professional-portal` (e `nx affected --target=build` para as libs compartilhadas tocadas) sem erros — sem `nx lint` (projeto não usa ESLint).
6. Nenhum arquivo `.spec.ts` novo criado no frontend (preferência já registrada do usuário).
