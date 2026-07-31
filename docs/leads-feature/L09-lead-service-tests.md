# L09 — Teste unitário: `LeadServiceTests`

**Repo:** `cleaners-api` · **Prioridade:** P1 · **Depende de:** L07

## Objetivo

Cobrir a regra de negócio não-trivial do `LeadService` com testes unitários, mesmo padrão de `FavoriteServiceTests.cs`.

## Arquivo a criar

- `tests/CleanersApi.Application.Tests/LeadServiceTests.cs`

## Especificação técnica

Seguir a mesma estrutura de setup de `FavoriteServiceTests.cs` (framework de teste, mocks/fakes de repositório — replicar a biblioteca de mock já usada lá, ex. Moq ou NSubstitute, o que já estiver em uso no projeto).

Casos mínimos a cobrir:

1. **`CreateAsync` sempre cria com `Status = New`**
   Chamar `CreateAsync` com um `CreateLeadRequestDto` qualquer e verificar que o `Lead` passado para `ILeadRepository.AddAsync` (ou o `LeadDto` retornado) tem `Status == "New"`, independentemente dos outros campos do request.

2. **`UpdateAsync` com `BookingId` de um `Booking` de outro profissional → retorna `null`**
   Mockar `ILeadRepository.GetAsync` retornando um `Lead` válido do profissional A, mas `IBookingRepository.GetByIdAsync` retornando um `Booking` cujo `ProfessionalId` é do profissional B. Chamar `UpdateAsync` como profissional A com esse `BookingId` → deve retornar `null` (nunca vincular um booking de outro profissional).

3. **Isolamento por dono em `UpdateAsync`/`UpdateStatusAsync`/`DeleteAsync`**
   Mockar `ILeadRepository.GetAsync(leadId, professionalId)` retornando `null` quando o `professionalId` não bate com o dono real do lead (comportamento que a própria assinatura do repositório já força) — verificar que os três métodos do serviço retornam `null`/`false` nesse caso, sem exceção.

4. **`UpdateStatusAsync` não altera nenhum outro campo além de `Status`**
   Partir de um `Lead` com `ContactName`/`ContactPhone`/`Message`/`City`/`Source`/`BookingId` preenchidos, chamar `UpdateStatusAsync`, e verificar que só `Status` mudou no objeto passado para `ILeadRepository.UpdateAsync` — os demais campos permanecem intactos.

Opcional, se o padrão de `FavoriteServiceTests` já cobrir esse tipo de caso para outros services: verificar que `CreateAsync`/`UpdateStatusAsync` chamam `ILeadNotifier` exatamente uma vez com os parâmetros esperados (`professionalId`, e no caso de `UpdateStatusAsync`, o novo `status`).

## Critério de verificação

- `dotnet test` no projeto `CleanersApi.Application.Tests` — todos os testes novos e os já existentes passam.
