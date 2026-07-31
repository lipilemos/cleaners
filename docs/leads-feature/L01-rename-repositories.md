# L01 — Rename dos repositories existentes (`Ef*Repository` → `*Repository`)

**Repo:** `cleaners-api` · **Prioridade:** P0 · **Depende de:** —

## Objetivo

Remover a sigla `Ef` do nome de todas as classes de repository existentes, padronizando o backend inteiro antes de introduzir o novo `LeadRepository` (que já nasce sem o prefixo). Puramente nomenclatura — nenhuma mudança de comportamento.

## Contexto

O usuário pediu explicitamente que o novo repository desta feature não se chamasse `EfLeadRepository`, e esclareceu que isso deve valer para **todos** os repositories já existentes, não só o novo — padronizando o backend inteiro em vez de criar uma inconsistência isolada.

## Arquivos a renomear (classe + arquivo)

Em `src/CleanersApi.Infrastructure/Repositories/`:

| Atual                             | Novo                            |
| --------------------------------- | ------------------------------- |
| `EfUserRepository.cs`             | `UserRepository.cs`             |
| `EfProfessionalRepository.cs`     | `ProfessionalRepository.cs`     |
| `EfBookingRepository.cs`          | `BookingRepository.cs`          |
| `EfReviewRepository.cs`           | `ReviewRepository.cs`           |
| `EfAvailabilityRuleRepository.cs` | `AvailabilityRuleRepository.cs` |
| `EfFavoriteRepository.cs`         | `FavoriteRepository.cs`         |

## Especificação técnica

1. Para cada arquivo da tabela: renomear o arquivo e o nome da classe pública dentro dele (mantendo a convenção de 1 classe pública por arquivo já usada no projeto). Nenhuma outra alteração no corpo da classe.
2. Atualizar `src/CleanersApi.Infrastructure/DependencyInjection.cs` — as 6 linhas:
   ```csharp
   services.AddScoped<IUserRepository, EfUserRepository>();
   services.AddScoped<IProfessionalRepository, EfProfessionalRepository>();
   services.AddScoped<IBookingRepository, EfBookingRepository>();
   services.AddScoped<IReviewRepository, EfReviewRepository>();
   services.AddScoped<IAvailabilityRuleRepository, EfAvailabilityRuleRepository>();
   services.AddScoped<IFavoriteRepository, EfFavoriteRepository>();
   ```
   passam a referenciar os novos nomes de classe (a interface do lado esquerdo **não muda**, só a implementação do lado direito).
3. Buscar por `Ef` em todo `src/` e `tests/` (grep case-sensitive) para garantir que nenhuma referência ficou solta — incluindo comentários/docstrings que citem o nome antigo da classe (ex.: doc-comments que mencionem "`EfProfessionalRepository`" em texto livre).
4. Não tocar em nada relacionado a Entity Framework em si (usings, `DbContext`, pacotes) — só o nome das classes de repository.

## Critério de verificação

- `dotnet build` no projeto inteiro compila sem erros.
- `grep -rn "Ef[A-Z]" src/ tests/` não retorna mais nenhuma classe de repository com o prefixo antigo (fora de comentários históricos/CHANGELOG, se houver).
- `dotnet test` (se já houver testes que dependem desses repositories, mesmo que via mocks de interface) continua passando sem alteração de comportamento.
