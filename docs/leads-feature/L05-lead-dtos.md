# L05 — DTOs de `Lead`

**Repo:** `cleaners-api` · **Prioridade:** P0 · **Depende de:** L02

## Objetivo

Definir os DTOs de request/response usados pelo `LeadsController` (L08) e `LeadService` (L07), seguindo a convenção de enums achatados como string PascalCase já usada por `AccountType`/`BookingDto.CancelledBy` (não o padrão ISO usado por `Currency`).

## Arquivos a criar

Em `src/CleanersApi.Application/Dtos/`:

- `LeadDto.cs`
- `CreateLeadRequestDto.cs`
- `UpdateLeadRequestDto.cs`
- `UpdateLeadStatusRequestDto.cs`

(Ou todos como `record`s no mesmo arquivo se o projeto já tiver esse costume para DTOs relacionados — conferir como `BookingDto`/`CreateBookingRequestDto`/`CancelBookingRequestDto` estão organizados hoje e replicar a mesma divisão de arquivos.)

## Especificação técnica

### `LeadDto`

```csharp
public record LeadDto(
    Guid Id,
    string ContactName,
    string ContactPhone,
    string? Message,
    string? City,
    string Source,
    string Status,
    Guid? BookingId,
    DateTimeOffset CreatedAt);
```

`Source` e `Status` são o enum (`LeadSource`/`LeadStatus`) achatado via `.ToString()` no mapper do `LeadService` — ou seja, chegam ao frontend como `"LandingPage"`, `"New"`, etc. (string PascalCase). Essa é a mesma convenção de `UserAccountDto.AccountType`/`BookingDto.CancelledBy` — **não confundir** com o padrão de `ServiceDto.Currency`, que usa código ISO 4217 em vez do nome do enum.

### `CreateLeadRequestDto`

```csharp
public record CreateLeadRequestDto(
    [Required] string ContactName,
    [Required] string ContactPhone,
    string? Message,
    string? City,
    [Required, EnumDataType(typeof(LeadSource))] string Source);
```

Não inclui `Status` — todo `Lead` criado por este DTO nasce `LeadStatus.New` (decisão tomada no `LeadService`, L07, não neste DTO).

### `UpdateLeadRequestDto`

```csharp
public record UpdateLeadRequestDto(
    [Required] string ContactName,
    [Required] string ContactPhone,
    string? Message,
    string? City,
    [Required, EnumDataType(typeof(LeadSource))] string Source,
    Guid? BookingId);
```

Corpo do `PUT /api/leads/{id}` — edição completa dos campos de contato + vínculo opcional com `Booking`. **Não** inclui `Status` (mudança de status é feita só pelo endpoint dedicado, ver `UpdateLeadStatusRequestDto`).

### `UpdateLeadStatusRequestDto`

```csharp
public record UpdateLeadStatusRequestDto(
    [Required, EnumDataType(typeof(LeadStatus))] string Status);
```

Corpo do `PUT /api/leads/{id}/status` — usado pelo drag-and-drop do quadro Kanban no frontend. Payload mínimo de propósito, espelhando por que `Booking` também separa `/confirm`/`/cancel` de um PUT genérico.

## Critério de verificação

- `dotnet build` compila.
- `[EnumDataType]` de fato rejeita (400 automático do `[ApiController]`) um valor de `Source`/`Status` que não bate com nenhum membro do enum correspondente — testar manualmente via Scalar depois que L08 estiver pronto.
