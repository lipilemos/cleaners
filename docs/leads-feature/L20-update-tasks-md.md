# L20 — Atualizar `TASKS.md`

**Repo:** `cleaners` (frontend) · **Prioridade:** P1 · **Depende de:** L18

## Objetivo

Registrar a feature no plano de tarefas do frontend, mesmo formato de tabela já usado (`ID | Tarefa | Prioridade | Depende de`).

## Arquivo a modificar

- `TASKS.md` (raiz do repositório `cleaners`), seção "Fase 5 — `professional-portal`: fluxo do profissional"

## Especificação técnica

Adicionar uma nova linha `T40`, logo após `T39` (Favoritar profissional — última linha hoje da Fase 5), seguindo o mesmo estilo de redação das linhas existentes (descrição compacta do que foi feito, com 🔗 **API** apontando pros endpoints novos):

```markdown
| T40 | Feature `leads`: quadro Kanban de contatos do profissional (landing page/site de anúncios/formulário/portal do usuário) — `LeadsStore` (`apps/professional-portal/core`... na verdade `features/leads`), 5 colunas (Novo/Em conversa/Agendado/Convertido/Perdido) via `@angular/cdk/drag-drop`, atualização em tempo real via `/hubs/leads` (mesmo padrão de `BookingsHub`, preparado para um futuro perfil de administrador de agência) — 🔗 **API** `GET/POST /api/leads`, `PUT /api/leads/{id}`, `PUT /api/leads/{id}/status`, `DELETE /api/leads/{id}` | ✅ | T20 |
```

Ajustar o texto entre parênteses sobre a localização do store antes de commitar — é só `apps/professional-portal/src/app/features/leads/leads.store.ts` (remover a nota "na verdade features/leads", que ficou como lembrete de revisão neste rascunho e não deve ir para o `TASKS.md` real).

Notas:

- Prioridade sugerida `✅` (concluída) só depois que a feature estiver de fato implementada e verificada ponta a ponta (L01–L19 + verificação de L16/L18) — se este arquivo for preenchido antes disso, usar `P1` como prioridade normal de tarefa ainda não feita, e trocar para `✅` só ao final.
- `Depende de: T20` (guards de rota autenticadas), mesma dependência mínima de outras features de `professional-portal` que só precisam de autenticação — a feature não depende de nenhuma outra tarefa numerada além disso (não depende de `T28`/`incoming-bookings`, por exemplo, mesmo reaproveitando `BookingsService` para o vínculo opcional).

## Critério de verificação

- A tabela da Fase 5 continua bem formatada (colunas alinhadas) depois da inserção.
- `T40` aparece na leitura geral do `TASKS.md` de forma consistente com as demais linhas — mesmo nível de detalhe, mesmo tom.
