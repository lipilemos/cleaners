---
name: feature-task-breakdown
description: Use quando o usuário pedir para planejar/detalhar uma feature nova (ou grande o suficiente para tocar vários arquivos/camadas) sem ainda implementar — "planeje", "quebra em tasks", "cria as tasks técnicas disso", "documenta o plano antes de mexer no código". Produz um índice de tasks (ordem, prioridade, dependências) e um arquivo técnico detalhado por task, em vez de escrever código de aplicação. Não usar para uma mudança pequena e isolada (poucos arquivos, um único componente/endpoint) — aí é mais rápido só implementar direto.
---

# Feature Task Breakdown

Transforma um pedido de feature (ou um plano já aprovado em modo de planejamento) numa pasta de documentos técnicos — um índice + um arquivo por task — prontos para execução própria ou por uma sessão futura, sem escrever nenhum código de aplicação neste passo.

## Quando usar

- O usuário pede para planejar uma feature nova antes de implementar.
- A feature envolve mais de uma camada (backend `cleaners-api` + frontend `cleaners`) ou mais de ~5 arquivos.
- O usuário quer revisar o escopo/dependências antes de comprometer tempo de implementação, ou quer entregar o trabalho em pedaços a outra pessoa/sessão.

Não usar para: um bugfix, um ajuste de estilo, uma mudança confinada a 1-2 arquivos já claros — nesses casos implemente direto.

## Processo

### 1. Entender o pedido e reunir contexto

- Ler `CLAUDE.md` (raiz do repo `cleaners`) inteiro ou pelo menos as seções relevantes ao domínio da feature (1.1–1.3 para saber se a feature toca o backend, 3–7 para convenções de frontend).
- Se a feature descreve algo já parcialmente coberto por uma skill deste projeto (agendamento → `google-calendar-mcp-scheduling`, i18n → `i18n-multi-language`, etc.), carregar essa skill também.
- Se o pedido já veio de um plano aprovado em modo de planejamento (`ExitPlanMode` já rodado), usar o conteúdo desse plano como ponto de partida em vez de re-explorar do zero — pular direto para o passo 3.

### 2. Explorar o código existente antes de especificar

Nunca inventar um DTO, nome de classe, ou estrutura de pasta por adivinhação. Antes de escrever qualquer task técnica, usar o agente **Explore** (até 3 em paralelo, um por área de investigação) para:

- Encontrar o agregado/feature mais parecido já implementado (ex.: um novo aggregate de domínio → olhar como o mais recente foi feito, camada por camada: `Domain/Entities`, `Application/Abstractions/*`, `Application/Services`, `Infrastructure/Repositories`, `Api/Controllers`, DI, migração).
- Encontrar o padrão de frontend mais parecido (uma feature de `professional-portal`/`client-app` semelhante: estrutura de store, computed por grupo/status, componente de card, dialog, etc.).
- Confirmar convenções de nomenclatura, module boundaries e se alguma dependência necessária (ex. `@angular/cdk/drag-drop`) já existe no `package.json` mas nunca foi usada — vale registrar isso explicitamente na task técnica correspondente.

Cada task técnica deve poder dizer "mirror exato de `<arquivo/padrão existente>`" em vez de descrever do zero — é isso que torna as tasks executáveis sem re-explorar o repositório inteiro de novo.

### 3. Resolver decisões de escopo com o usuário antes de detalhar

Antes de quebrar em tasks, identificar decisões que só o usuário pode tomar e perguntar via `AskUserQuestion` (nunca assumir em silêncio quando o custo de errar é retrabalho de várias tasks já escritas). Perguntas típicas:

- Um novo conceito de domínio pertence a quem (multi-tenant? dono único? fila compartilhada?).
- A feature precisa de tempo real (SignalR) agora, ou HTTP simples basta?
- O que fica **fora** de escopo deliberadamente (ex.: construir só o consumo, não a captura)?
- Convenções de nomenclatura que o usuário queira diferentes do padrão atual do projeto (e se a mudança é só para o código novo ou um rename retroativo do que já existe).

Só avançar para o passo 4 depois dessas respostas — reescrever uma leva de 15+ arquivos de task por causa de uma decisão de escopo não perguntada antes é o erro mais caro deste processo.

### 4. Quebrar em tasks pequenas e ordenadas

Critérios para o tamanho de uma task: cada uma deve corresponder a uma unidade coesa de trabalho (uma camada, um componente, um conjunto de arquivos que sempre mudam juntos) — nem tão grande que vire "implemente o backend inteiro", nem tão pequena que vire "crie 1 enum".

Convenção de ID: prefixo curto derivado do nome da feature (2-3 letras maiúsculas, ex. `L` para "Leads") + número de 2 dígitos sequencial (`L01`, `L02`, ...), na ordem de dependência (não alfabética).

Para cada task, registrar:

- **Repo**: `cleaners-api` ou `cleaners` (frontend) — projeto é multi-repo (ver CLAUDE.md 1.1), toda task precisa deixar isso explícito.
- **Prioridade**: `P0` (bloqueante) / `P1` (importante mas não trava as outras) / `P2` (pode esperar) — mesmo vocabulário de `TASKS.md`.
- **Depende de**: outros IDs desta mesma leva, ou `—` se não depende de nada.

Ordem recomendada, salvo a feature ser puramente frontend ou puramente backend:

1. Backend de ponta a ponta primeiro (domain → persistência/migração → repository → DTOs → serviço/regra de negócio → controller → testes unitários), já que o frontend depende dos tipos gerados a partir do OpenAPI real (CLAUDE.md 6.2) — nunca inventar o DTO no frontend antes do backend existir.
2. Frontend de baixo para cima: regenerar tipos OpenAPI → model (`libs/shared/models`) + service HTTP (`libs/shared/data-access`) → canal de tempo real se houver → store da feature → componentes de apresentação → componente container/tela → menu/rotas → i18n (três idiomas, sempre por último dentro do frontend porque depende das chaves usadas pelos componentes já escritos).
3. Duas tasks de manutenção de documentação, sempre presentes:
   - Atualizar `CLAUDE.md` seção 1.3 se a feature tocou o backend — **não** deixar para o fim de tudo, deve rodar logo depois das tasks de backend (regra já registrada do projeto: mudança de estrutura do backend atualiza CLAUDE.md 1.3 na mesma sessão/commit, nunca um arquivo de memória separado).
   - Adicionar uma linha nova em `TASKS.md` (frontend) na fase correspondente, com 🔗 **API** apontando pros endpoints novos se aplicável.
4. **Nenhuma task de `.spec.ts` no frontend** — preferência já registrada do usuário deste projeto (remover, não adicionar). Testes de backend (`tests/CleanersApi.Application.Tests`) seguem o padrão já existente (mirror do teste do service mais parecido) e ganham task própria.

### 5. Escrever os arquivos

Local: `docs/<slug-da-feature>/` na raiz do repo `cleaners` (mesmo se parte do trabalho for no `cleaners-api` — cada task deixa o `Repo:` explícito, evita fragmentar a mesma feature em dois lugares).

- `docs/<slug-da-feature>/00-overview.md`:
  - Resumo do contexto/problema/decisão de escopo (2-4 parágrafos, incluindo o que ficou decidido no passo 3).
  - Tabela: `ID | Título | Repo | Prioridade | Depende de | Arquivo`.
  - Seção "Ordem de execução recomendada".
  - Seção "Verificação do conjunto completo" — critério de ponta a ponta, além do critério individual de cada task.

- `docs/<slug-da-feature>/<ID>-<slug-da-task>.md`, um por task, sempre com esta estrutura:
  ```markdown
  # <ID> — <Título>

  **Repo:** <cleaners-api|cleaners (frontend)> · **Prioridade:** <P0|P1|P2> · **Depende de:** <IDs ou —>

  ## Objetivo

  (1-3 frases: o que esta task entrega e por quê)

  ## Arquivos a criar/modificar

  (lista de paths)

  ## Especificação técnica

  (assinaturas de método, snippets de código, nome exato de classes/arquivos a espelhar,
  casos de borda — detalhado o suficiente pra implementar sem precisar re-perguntar nada
  que já foi decidido no passo 3, mas sem escrever o arquivo final por inteiro)

  ## Critério de verificação

  (como confirmar que esta task específica está correta — comando a rodar, comportamento a testar)
  ```

## Regras

- **Nunca implementar código de aplicação neste passo** — o entregável são os arquivos de `docs/`. Se o usuário quiser implementar em seguida, isso é um pedido separado e explícito (ex. "implementa a L01"), e cada arquivo de task deve ser autossuficiente o bastante pra isso não exigir reler o resto da conversa.
- Toda decisão registrada no passo 3 (inclusive as que vieram de rejeição/correção do usuário sobre um rascunho anterior) precisa aparecer no `00-overview.md`, não só ficar implícita espalhada pelas tasks.
- Especificação técnica é `Repo`-aware: uma task de backend nunca menciona convenções Angular como se fossem óbvias, e vice-versa.
- Se alguma convenção do projeto está sendo alterada como parte da feature (ex. um rename retroativo, uma nova convenção de nomenclatura), isso vira sua própria task no início da lista (prioridade `P0`, sem dependências) — nunca misturado silenciosamente dentro da task do novo código.
