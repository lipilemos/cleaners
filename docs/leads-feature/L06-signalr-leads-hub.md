# L06 — SignalR: `LeadsHub` + `ILeadNotifier` + `SignalRLeadNotifier`

**Repo:** `cleaners-api` · **Prioridade:** P1 · **Depende de:** L05

## Objetivo

Adicionar tempo real ao quadro de leads, mesma arquitetura já usada por `Booking` (`BookingsHub`/`IBookingNotifier`/`SignalRBookingNotifier`), mas com um hub dedicado (`LeadsHub`) para não misturar os dois canais de broadcast.

## Por que isso existe já nesta fase

O quadro de leads hoje é de uso pessoal de um único profissional — a rigor, HTTP + reload manual já resolveria. Mas o usuário sinalizou que no futuro existirão perfis de administrador gerenciando vários profissionais (modelo agência), ou seja, mais de um viewer podendo observar o mesmo quadro. Construir o mecanismo de broadcast agora evita ter que re-arquitetar quando esse papel existir — o admin do futuro só precisaria se conectar ao mesmo `/hubs/leads` e ouvir eventos de cada profissional que gerencia (`Clients.User(id)` já é compatível com isso). Não é para implementar o admin agora, só não bloquear o caminho.

## Arquivos a criar/modificar

- `src/CleanersApi.Api/Hubs/LeadsHub.cs` (novo)
- `src/CleanersApi.Application/Abstractions/Services/ILeadNotifier.cs` (novo)
- `src/CleanersApi.Api/Hubs/SignalRLeadNotifier.cs` (novo)
- `src/CleanersApi.Api/Program.cs` (modificar — mapear o hub + registrar DI)

## Especificação técnica

### `LeadsHub`

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace CleanersApi.Api.Hubs;

/// <summary>Hub de eventos de Lead (mapeado em /hubs/leads, ver Program.cs) — propaga criação e mudança
/// de status em tempo real para o quadro de contatos do professional-portal. Nenhum método RPC: é só o
/// canal de broadcast usado por SignalRLeadNotifier via IHubContext&lt;LeadsHub&gt;. Mesmo mecanismo de
/// autenticação por cookie httpOnly do resto da API (ver BookingsHub para o precedente exato).</summary>
[Authorize]
public class LeadsHub : Hub
{
}
```

### `ILeadNotifier`

```csharp
namespace CleanersApi.Application.Abstractions.Services;

public interface ILeadNotifier
{
    Task NotifyLeadCreatedAsync(LeadDto lead, Guid professionalId, CancellationToken cancellationToken);

    Task NotifyStatusChangedAsync(Guid leadId, Guid professionalId, string status, CancellationToken cancellationToken);
}
```

(ajustar o `using` de `LeadDto` conforme o namespace real de `Application/Dtos`.)

### `SignalRLeadNotifier`

```csharp
using CleanersApi.Application.Abstractions.Services;
using Microsoft.AspNetCore.SignalR;

namespace CleanersApi.Api.Hubs;

/// <summary>Implementação de ILeadNotifier (Application) usando o hub SignalR concreto — mesmo raciocínio
/// de SignalRBookingNotifier: vive na Api porque é a única camada que pode referenciar
/// Microsoft.AspNetCore.SignalR/LeadsHub.</summary>
public class SignalRLeadNotifier(IHubContext<LeadsHub> hubContext) : ILeadNotifier
{
    public async Task NotifyLeadCreatedAsync(LeadDto lead, Guid professionalId, CancellationToken cancellationToken)
    {
        await hubContext.Clients.User(professionalId.ToString())
            .SendAsync("leadCreated", new { lead }, cancellationToken);
    }

    public async Task NotifyStatusChangedAsync(
        Guid leadId, Guid professionalId, string status, CancellationToken cancellationToken)
    {
        var payload = new { leadId, status };

        await hubContext.Clients.User(professionalId.ToString())
            .SendAsync("leadStatusChanged", payload, cancellationToken);
    }
}
```

Reaproveita o `ClaimsUserIdProvider` já registrado como `IUserIdProvider` (singleton, usado por `BookingsHub`) — **não** registrar um segundo provider, `Clients.User(id)` já resolve pela claim `sub` independente de qual hub está sendo usado.

### `Program.cs`

1. Mapear o hub, logo após o `MapHub<BookingsHub>` existente:
   ```csharp
   app.MapHub<LeadsHub>("/hubs/leads");
   ```
2. Registrar `ILeadNotifier`/`SignalRLeadNotifier` no mesmo local/forma em que `IBookingNotifier`/`SignalRBookingNotifier` está registrado hoje (conferir se é diretamente em `Program.cs` ou em algum `DependencyInjection` da camada Api, e replicar exatamente o mesmo padrão — não inventar um local novo).

### `CsrfMiddleware`

Nenhum ajuste necessário — a isenção já existente (`context.Request.Path.StartsWithSegments("/hubs")`) cobre qualquer path debaixo de `/hubs/`, incluindo o novo `/hubs/leads`.

## Critério de verificação

- `dotnet build` compila.
- Subir a API e conectar manualmente ao hub (ex.: via um cliente SignalR de teste ou só validar que `/hubs/leads` responde ao handshake) autenticado com o cookie de sessão de um `Professional`.
- Verificação de ponta a ponta fica completa só depois de L07 (que efetivamente dispara os eventos) e L12 (cliente frontend) — aqui o critério é só "a infraestrutura do hub existe e compila".
