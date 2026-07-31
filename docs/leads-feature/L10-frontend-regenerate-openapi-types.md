# L10 — Frontend: regenerar tipos OpenAPI

**Repo:** `cleaners` (frontend) · **Prioridade:** P0 · **Depende de:** L08

## Objetivo

Materializar os tipos TypeScript dos novos DTOs de `Lead` a partir do schema OpenAPI real da API .NET, seguindo a regra do projeto de nunca escrever DTOs manualmente por adivinhação (CLAUDE.md seção 6.2).

## Pré-requisito

A API (`cleaners-api`) precisa estar rodando localmente com o `LeadsController` (L08) já implementado e expondo `/openapi/v1.json`.

## Passos

1. Confirmar que `cleaners-api` está de pé (`dotnet run --project src/CleanersApi.Api`, ou equivalente).
2. Rodar o script de geração já existente no repositório frontend:
   ```
   nx run api-types:generate
   ```
   (nome exato do target conforme já documentado em CLAUDE.md seção 6.2 / `tools/api-types/generate.mjs` — conferir o comando exato no `package.json`/`nx.json` do workspace antes de rodar, caso o nome do target tenha mudado desde a última vez que foi usado.)
3. Conferir que `libs/shared/data-access/src/generated/api-types.ts` foi atualizado e agora contém os schemas `LeadDto`, `CreateLeadRequestDto`, `UpdateLeadRequestDto`, `UpdateLeadStatusRequestDto`.

## Regras importantes

- **Nunca editar `api-types.ts` manualmente** — é sempre saída do gerador.
- Se o `LeadsController` usar `IActionResult` puro em vez de `ActionResult<LeadDto>` em algum action, o schema daquele DTO específico pode não aparecer no OpenAPI gerado (mesmo problema já documentado para `AuthController`/`MeController` em CLAUDE.md seção 1.3, "Pendências conhecidas"). Se isso acontecer, ajustar as assinaturas do `LeadsController` (L08) para `ActionResult<LeadDto>` em vez de mudar a estratégia de geração de tipos.

## Critério de verificação

- `git diff libs/shared/data-access/src/generated/api-types.ts` mostra os 4 novos schemas adicionados, sem remoção inesperada de schemas já existentes.
- `nx build data-access` (ou o build afetado equivalente) compila sem erro referenciando os novos tipos.
