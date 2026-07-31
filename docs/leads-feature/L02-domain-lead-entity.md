# L02 — Domain: enums e entidade `Lead`

**Repo:** `cleaners-api` · **Prioridade:** P0 · **Depende de:** L01

## Objetivo

Criar o novo agregado de domínio `Lead` e os dois enums que o acompanham, seguindo exatamente as convenções já usadas por `Favorite`/`Booking`/`Service`.

## Arquivos a criar/modificar

- `src/CleanersApi.Domain/Enums/LeadStatus.cs` (novo)
- `src/CleanersApi.Domain/Enums/LeadSource.cs` (novo)
- `src/CleanersApi.Domain/Entities/Lead.cs` (novo)
- `src/CleanersApi.Domain/Entities/Professional.cs` (modificar — adicionar nav collection)

## Especificação técnica

### `LeadStatus`

```csharp
namespace CleanersApi.Domain.Enums;

public enum LeadStatus
{
    New,
    InConversation,
    Scheduled,
    Converted,
    Lost,
}
```

As 5 colunas do quadro Kanban, nesta ordem. Armazenado como `int` no banco (mesma convenção de `BookingStatus`/`Currency` — **sem** `HasConversion<string>`).

### `LeadSource`

```csharp
namespace CleanersApi.Domain.Enums;

public enum LeadSource
{
    LandingPage,
    AdSite,
    Form,
    ClientPortal,
}
```

Canal de origem do contato: landing page, site de anúncios, formulário avulso, ou o próprio portal do usuário (`client-app`). Também `int` no banco, mesma convenção.

### `Lead` (entidade)

POCO simples, sem comportamento (mesmo estilo de `Favorite.cs`):

```csharp
namespace CleanersApi.Domain.Entities;

/// <summary>Contato recebido por um Professional fora do fluxo padrão de busca do client-app (landing
/// page, site de anúncios, formulário avulso, ou o próprio portal do usuário) — gerenciado num quadro
/// estilo Scrum no professional-portal (feature leads). Sempre nasce já vinculado a um Professional
/// específico; BookingId é setado manualmente quando o contato vira um agendamento real.</summary>
public class Lead
{
    public Guid Id { get; set; }
    public Guid ProfessionalId { get; set; }
    public Professional? Professional { get; set; }
    public string ContactName { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;
    public string? Message { get; set; }
    public string? City { get; set; }
    public LeadSource Source { get; set; }
    public LeadStatus Status { get; set; }
    public Guid? BookingId { get; set; }
    public Booking? Booking { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}
```

Notas:

- `Status` **não** tem valor default atribuído no construtor/inicializador — quem decide que todo `Lead` novo nasce `LeadStatus.New` é o `LeadService.CreateAsync` (L07), não a entidade.
- `Booking`/`BookingId` são opcionais (`Guid?`/`Booking?`) — nem todo lead vira um agendamento.

### `Professional.cs`

Adicionar a nav collection simétrica a `Bookings`/`Reviews` já existentes:

```csharp
public ICollection<Lead> Leads { get; set; } = new List<Lead>();
```

## Critério de verificação

- `dotnet build` compila sem erros (mesmo sem `DbContext`/migração ainda — a entidade e os enums são código puro de domínio, sem dependência de EF Core).
