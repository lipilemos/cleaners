# L04 — Repository: `ILeadRepository` + `LeadRepository`

**Repo:** `cleaners-api` · **Prioridade:** P0 · **Depende de:** L02, L03

## Objetivo

Criar a interface de repositório e a implementação EF Core para `Lead`, seguindo o padrão de CRUD completo já usado para `Service` (via `ProfessionalRepository.GetServiceAsync/UpdateServiceAsync/RemoveServiceAsync`, pós-rename de L01) — não o padrão mais simples de `Favorite` (que só tem add/remove, sem edição in-place).

## Arquivos a criar

- `src/CleanersApi.Application/Abstractions/Repositories/ILeadRepository.cs`
- `src/CleanersApi.Infrastructure/Repositories/LeadRepository.cs` (sem prefixo `Ef` — ver L01)

## Especificação técnica

### `ILeadRepository`

```csharp
using CleanersApi.Domain.Entities;

namespace CleanersApi.Application.Abstractions.Repositories;

public interface ILeadRepository
{
    Task<IReadOnlyList<Lead>> GetByProfessionalIdAsync(Guid professionalId, CancellationToken cancellationToken);

    Task<Lead?> GetAsync(Guid leadId, Guid professionalId, CancellationToken cancellationToken);

    Task AddAsync(Lead lead, CancellationToken cancellationToken);

    Task UpdateAsync(Lead lead, CancellationToken cancellationToken);

    Task RemoveAsync(Lead lead, CancellationToken cancellationToken);
}
```

### `LeadRepository` (Infrastructure)

Implementação EF Core direta via `CleanersApiDbContext` injetado por primary constructor, mesmo estilo do `ProfessionalRepository` (pós-rename) para os métodos de `Service`:

```csharp
using CleanersApi.Application.Abstractions.Repositories;
using CleanersApi.Domain.Entities;
using CleanersApi.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CleanersApi.Infrastructure.Repositories;

public class LeadRepository(CleanersApiDbContext dbContext) : ILeadRepository
{
    public Task<IReadOnlyList<Lead>> GetByProfessionalIdAsync(Guid professionalId, CancellationToken cancellationToken)
    {
        // implementação: dbContext.Leads.Where(l => l.ProfessionalId == professionalId)
        //   .OrderByDescending(l => l.CreatedAt).ToListAsync(cancellationToken)
        // (retorno como IReadOnlyList — conferir se o projeto já usa um helper/cast, senão .ToListAsync() direto serve)
    }

    public Task<Lead?> GetAsync(Guid leadId, Guid professionalId, CancellationToken cancellationToken)
    {
        // dbContext.Leads.FirstOrDefaultAsync(l => l.Id == leadId && l.ProfessionalId == professionalId, cancellationToken)
    }

    public async Task AddAsync(Lead lead, CancellationToken cancellationToken)
    {
        dbContext.Leads.Add(lead);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Lead lead, CancellationToken cancellationToken)
    {
        dbContext.Leads.Update(lead);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task RemoveAsync(Lead lead, CancellationToken cancellationToken)
    {
        dbContext.Leads.Remove(lead);
        await dbContext.SaveChangesAsync(cancellationToken);
    }
}
```

Pontos importantes:

- `GetAsync` filtra **sempre** por `leadId` **e** `professionalId` na mesma query — nunca buscar só pelo id do lead e checar o dono depois em memória (mesma regra de segurança já aplicada a `GetServiceAsync`).
- `GetByProfessionalIdAsync` retorna a lista completa (todos os status) ordenada por `CreatedAt desc` — o agrupamento em colunas do Kanban é responsabilidade do frontend (`LeadsStore`, L13), não do backend.
- Sem unit-of-work/batching — cada método chama `SaveChangesAsync` individualmente, mesmo padrão de todos os outros repositories do projeto.

## Critério de verificação

- `dotnet build` compila (ainda sem consumidor real — `LeadService`/`LeadsController` vêm em L07/L08 — mas a interface/implementação já devem compilar isoladamente, com um teste manual simples ou só via build).
- Revisar que `GetAsync` nunca é chamável só com `leadId` (a assinatura já força os dois parâmetros).
