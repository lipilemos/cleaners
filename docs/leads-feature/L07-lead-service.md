# L07 — Service: `ILeadService` + `LeadService`

**Repo:** `cleaners-api` · **Prioridade:** P0 · **Depende de:** L04, L05, L06

## Objetivo

Implementar toda a regra de negócio de `Lead`: criação sempre em `New`, edição de campos de contato (com validação de posse do `BookingId` vinculado), mudança de status dedicada, exclusão, e o disparo dos eventos de tempo real via `ILeadNotifier`. Nenhuma dessas regras vive no controller (L08) nem no repository (L04) — regra de fluxo obrigatória do projeto (`Controller → IService → Service → IRepository`).

## Arquivos a criar

- `src/CleanersApi.Application/Abstractions/Services/ILeadService.cs`
- `src/CleanersApi.Application/Services/LeadService.cs`

## Especificação técnica

### `ILeadService`

```csharp
namespace CleanersApi.Application.Abstractions.Services;

public interface ILeadService
{
    Task<IReadOnlyList<LeadDto>> GetMineAsync(Guid professionalId, CancellationToken cancellationToken);

    Task<LeadDto> CreateAsync(Guid professionalId, CreateLeadRequestDto request, CancellationToken cancellationToken);

    Task<LeadDto?> UpdateAsync(
        Guid professionalId, Guid leadId, UpdateLeadRequestDto request, CancellationToken cancellationToken);

    Task<LeadDto?> UpdateStatusAsync(
        Guid professionalId, Guid leadId, UpdateLeadStatusRequestDto request, CancellationToken cancellationToken);

    Task<bool> DeleteAsync(Guid professionalId, Guid leadId, CancellationToken cancellationToken);
}
```

### `LeadService`

Primary constructor injetando `ILeadRepository`, `IBookingRepository` (já existe, usado para validar o vínculo opcional com `Booking`), e `ILeadNotifier` (L06):

```csharp
public sealed class LeadService(
    ILeadRepository leadRepository,
    IBookingRepository bookingRepository,
    ILeadNotifier leadNotifier) : ILeadService
{
    // ...
}
```

**`GetMineAsync(professionalId, ct)`**

- `leadRepository.GetByProfessionalIdAsync(professionalId, ct)` → `.Select(ToDto).ToList()`.

**`CreateAsync(professionalId, request, ct)`**

- Monta um `Lead` novo:
  - `Id = Guid.NewGuid()`
  - `ProfessionalId = professionalId`
  - `ContactName = request.ContactName`, `ContactPhone = request.ContactPhone`, `Message = request.Message`, `City = request.City`
  - `Source = Enum.Parse<LeadSource>(request.Source)`
  - `Status = LeadStatus.New` (sempre — ignorar qualquer coisa que não seja explicitamente este valor)
  - `CreatedAt = DateTimeOffset.UtcNow`
- `await leadRepository.AddAsync(lead, ct)`.
- Mapeia para `LeadDto`, chama `await leadNotifier.NotifyLeadCreatedAsync(dto, professionalId, ct)` **depois** de persistir com sucesso.
- Retorna o DTO.

**`UpdateAsync(professionalId, leadId, request, ct)`**

- `var lead = await leadRepository.GetAsync(leadId, professionalId, ct);` — `null` → retorna `null` (o controller traduz para 404).
- Se `request.BookingId` não for `null`:
  - `var booking = await bookingRepository.GetByIdAsync(request.BookingId.Value, ct);` (conferir o nome exato do método em `IBookingRepository` e usar o que já existir).
  - Se `booking is null || booking.ProfessionalId != professionalId` → retornar `null` (mesmo padrão "não distingue o motivo" já usado em `Service`/`Booking` — não vazar se o booking existe mas é de outro profissional).
- Muta `lead.ContactName`, `lead.ContactPhone`, `lead.Message`, `lead.City`, `lead.Source = Enum.Parse<LeadSource>(request.Source)`, `lead.BookingId = request.BookingId`. **Não** toca em `lead.Status`.
- `await leadRepository.UpdateAsync(lead, ct)`.
- Retorna `ToDto(lead)`. (Sem notificação em tempo real para edição simples de campos — só `Create`/`UpdateStatus` notificam, ver "Escopo do broadcast" abaixo.)

**`UpdateStatusAsync(professionalId, leadId, request, ct)`**

- `var lead = await leadRepository.GetAsync(leadId, professionalId, ct);` — `null` → `null`.
- `lead.Status = Enum.Parse<LeadStatus>(request.Status);`
- `await leadRepository.UpdateAsync(lead, ct)`.
- `await leadNotifier.NotifyStatusChangedAsync(leadId, professionalId, request.Status, ct)`.
- Retorna `ToDto(lead)`.

**`DeleteAsync(professionalId, leadId, ct)`**

- `var lead = await leadRepository.GetAsync(leadId, professionalId, ct);` — `null` → `false`.
- `await leadRepository.RemoveAsync(lead, ct)`.
- Retorna `true`.

**Mapper privado estático**

```csharp
private static LeadDto ToDto(Lead lead) => new(
    lead.Id,
    lead.ContactName,
    lead.ContactPhone,
    lead.Message,
    lead.City,
    lead.Source.ToString(),
    lead.Status.ToString(),
    lead.BookingId,
    lead.CreatedAt);
```

### Escopo do broadcast (por que só `Create`/`UpdateStatus`)

O quadro Kanban reage visualmente a "um card novo apareceu" e "um card mudou de coluna" — são os dois eventos que fazem sentido propagar em tempo real entre abas/futuros viewers admin. Edição de campos de contato (`UpdateAsync`) e exclusão (`DeleteAsync`) não precisam de notificação nesta primeira versão — manter o escopo do notifier restrito a esses dois eventos evita complexidade que não foi pedida.

## Critério de verificação

- `dotnet build` compila.
- Cobertura detalhada de comportamento fica em L09 (`LeadServiceTests`), mas antes disso: rodar manualmente via Scalar (depois de L08) e confirmar que `CreateAsync` sempre resulta em `Status: "New"` independente do que for enviado, e que `UpdateAsync` com um `BookingId` de outro profissional retorna 404.
