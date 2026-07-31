# L08 — Controller: `LeadsController` + registro DI

**Repo:** `cleaners-api` · **Prioridade:** P0 · **Depende de:** L07

## Objetivo

Expor `ILeadService` via HTTP, restrito a `Professional` autenticado, seguindo exatamente o padrão de resolução de identidade/autorização manual já usado em `ProfessionalsController`/`FavoritesController`.

## Arquivos a criar/modificar

- `src/CleanersApi.Api/Controllers/LeadsController.cs` (novo)
- `src/CleanersApi.Infrastructure/DependencyInjection.cs` (modificar — registrar `ILeadRepository`)
- `src/CleanersApi.Application/DependencyInjection.cs` (modificar — registrar `ILeadService`)

## Especificação técnica

### `LeadsController`

```csharp
[ApiController]
[Route("api/leads")]
[Authorize]
public class LeadsController(ILeadService leadService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
    {
        var (professionalId, error) = ResolveProfessionalId();
        if (error is not null) return error;

        var leads = await leadService.GetMineAsync(professionalId!.Value, cancellationToken);
        return Ok(leads);
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateLeadRequestDto request, CancellationToken cancellationToken)
    {
        var (professionalId, error) = ResolveProfessionalId();
        if (error is not null) return error;

        var lead = await leadService.CreateAsync(professionalId!.Value, request, cancellationToken);
        return Ok(lead);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id, [FromBody] UpdateLeadRequestDto request, CancellationToken cancellationToken)
    {
        var (professionalId, error) = ResolveProfessionalId();
        if (error is not null) return error;

        var lead = await leadService.UpdateAsync(professionalId!.Value, id, request, cancellationToken);
        return lead is null ? NotFound() : Ok(lead);
    }

    [HttpPut("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(
        Guid id, [FromBody] UpdateLeadStatusRequestDto request, CancellationToken cancellationToken)
    {
        var (professionalId, error) = ResolveProfessionalId();
        if (error is not null) return error;

        var lead = await leadService.UpdateStatusAsync(professionalId!.Value, id, request, cancellationToken);
        return lead is null ? NotFound() : Ok(lead);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var (professionalId, error) = ResolveProfessionalId();
        if (error is not null) return error;

        var deleted = await leadService.DeleteAsync(professionalId!.Value, id, cancellationToken);
        return deleted ? NoContent() : NotFound();
    }

    private (Guid? ProfessionalId, ActionResult? Error) ResolveProfessionalId()
    {
        var idClaim = User.FindFirstValue(JwtRegisteredClaimNames.Sub);
        var accountTypeClaim = User.FindFirstValue("account_type");
        if (idClaim is null || !Guid.TryParse(idClaim, out var id) || accountTypeClaim is null)
        {
            return (null, Unauthorized());
        }

        if (Enum.Parse<AccountType>(accountTypeClaim) != AccountType.Professional)
        {
            return (null, Forbid());
        }

        return (id, null);
    }
}
```

Copiar o `ResolveProfessionalId()` literalmente do `ProfessionalsController` (ou `FavoritesController.ResolveUserId()` invertido para `Professional`) em vez de reescrever do zero — são idênticos hoje entre os controllers que fazem essa checagem.

### DI

Em `src/CleanersApi.Infrastructure/DependencyInjection.cs`, logo após a linha de `Favorite`:

```csharp
services.AddScoped<ILeadRepository, LeadRepository>();
```

Em `src/CleanersApi.Application/DependencyInjection.cs`, mesmo local/ordem de `Favorite`:

```csharp
services.AddScoped<ILeadService, LeadService>();
```

(`ILeadNotifier`/`SignalRLeadNotifier` já foi registrado em L06, na camada Api.)

## Critério de verificação

- `dotnet build` compila, API sobe sem erro.
- Via Scalar (`/scalar/v1`), autenticado como `Professional`: `GET /api/leads` retorna `[]` vazio inicialmente; `POST /api/leads` cria e retorna um `LeadDto` com `status: "New"`; `PUT /{id}/status` move para outro status; `DELETE /{id}` retorna 204; qualquer chamada com `id` de um lead inexistente retorna 404.
- Autenticado como `User`: qualquer endpoint de `/api/leads` retorna 403.
- Sem autenticação: qualquer endpoint retorna 401.
