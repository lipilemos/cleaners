# L19 — Atualizar `CLAUDE.md` (seção 1.3)

**Repo:** `cleaners` (frontend, mas documenta a estrutura do `cleaners-api`) · **Prioridade:** P0 · **Depende de:** L09

## Objetivo

Manter `CLAUDE.md` seção 1.3 como o índice único e vivo da estrutura do backend (regra já registrada do projeto — nunca um arquivo de memória separado para isso). Fazer isso **logo depois de L09**, no mesmo bloco de trabalho do backend, não esperar o frontend inteiro terminar.

## Arquivo a modificar

- `CLAUDE.md` (raiz do repositório `cleaners`), seção "1.3 Índice da estrutura atual do backend (`cleaners-api`)"

## Especificação técnica

Adicionar/ajustar, seguindo o estilo e nível de detalhe já usado para `Favorite` (a entidade mais recente documentada ali antes desta feature):

1. **Entidades de domínio**: novo parágrafo para `Lead` na lista de entidades (`Domain/Entities`), no mesmo formato dos existentes — campos, enums `LeadStatus`/`LeadSource`, e a decisão registrada de que cada lead já nasce vinculado a um profissional específico (sem fila compartilhada).

2. **DTOs expostos hoje**: adicionar `LeadDto`, `CreateLeadRequestDto`, `UpdateLeadRequestDto`, `UpdateLeadStatusRequestDto` à lista, na mesma forma compacta já usada para os DTOs existentes (campos entre parênteses + uma frase de contexto).

3. **Tabela de endpoints existentes**: adicionar uma linha por rota:
   - `GET /api/leads` — `[Authorize]` + `account_type=Professional` — lista os leads do profissional logado.
   - `POST /api/leads` — idem — cria um lead (sempre `status: "New"`).
   - `PUT /api/leads/{id}` — idem — edita campos de contato + vínculo opcional com `Booking`.
   - `PUT /api/leads/{id}/status` — idem — move o lead entre colunas do quadro.
   - `DELETE /api/leads/{id}` — idem — remove um lead.

4. **Seção "Tempo real"**: acrescentar o hub `LeadsHub` (`/hubs/leads`) ao parágrafo que já descreve `BookingsHub`/`SignalRBookingNotifier`/`CsrfMiddleware` — mencionar que segue exatamente o mesmo mecanismo, e a nota de que foi construído já pensando num futuro perfil de administrador de agência (mesma frase de intenção usada no plano desta feature, resumida).

5. **Seção "Persistência"**: adicionar `AddLeads` à lista de migrations aplicadas, na mesma posição cronológica (depois de `AddFavorites`).

6. **Rename dos repositories** (L01): em qualquer lugar do CLAUDE.md que hoje mencione `EfProfessionalRepository`, `EfBookingRepository`, `EfUserRepository`, `EfReviewRepository`, `EfAvailabilityRuleRepository` ou `EfFavoriteRepository` pelo nome antigo (buscar por `Ef` no arquivo), atualizar para o novo nome sem o prefixo (`ProfessionalRepository`, `BookingRepository`, etc.).

## Critério de verificação

- `grep -n "Ef[A-Z]" CLAUDE.md` não retorna mais nenhuma ocorrência do nome antigo de repository.
- Seção 1.3 lida de ponta a ponta continua coerente e no mesmo nível de detalhe do resto do documento — não deve parecer "colada por fora" do estilo existente.
- Qualquer pessoa (ou sessão futura de Claude Code) que leia só o CLAUDE.md, sem acessar `cleaners-api`, consegue entender que `Lead`/`/api/leads`/`LeadsHub` existem e como funcionam, no mesmo nível que já consegue entender `Favorite`/`/api/favorites` hoje.
