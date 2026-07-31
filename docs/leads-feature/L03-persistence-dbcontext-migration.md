# L03 — Persistência: `DbContext` + migração `AddLeads`

**Repo:** `cleaners-api` · **Prioridade:** P0 · **Depende de:** L02

## Objetivo

Registrar `Lead` no `CleanersApiDbContext` (DbSet + configuração fluente) e gerar/aplicar a migração EF Core correspondente.

## Arquivos a modificar/criar

- `src/CleanersApi.Infrastructure/Persistence/CleanersApiDbContext.cs` (modificar)
- `src/CleanersApi.Infrastructure/Persistence/Migrations/<timestamp>_AddLeads.cs` (+ `.Designer.cs`) (gerados pelo `dotnet ef migrations add`)
- `src/CleanersApi.Infrastructure/Persistence/Migrations/CleanersApiDbContextModelSnapshot.cs` (atualizado automaticamente)

## Especificação técnica

### `CleanersApiDbContext.cs`

1. `DbSet` — adicionar logo após `Favorites`:

   ```csharp
   public DbSet<Lead> Leads => Set<Lead>();
   ```

2. Bloco de configuração fluente em `OnModelCreating`, no mesmo padrão dos blocos existentes (ver o bloco de `Favorite` como referência direta de estilo), adicionado após ele:

   ```csharp
   modelBuilder.Entity<Lead>(entity =>
   {
       entity.HasIndex(l => l.ProfessionalId);

       entity.Property(l => l.ContactName)
           .IsRequired()
           .HasMaxLength(200); // mesmo tamanho de User.Name

       entity.Property(l => l.ContactPhone)
           .IsRequired()
           .HasMaxLength(30); // conferir o valor exato usado em User.Phone/Professional.Phone e replicar

       entity.Property(l => l.Message)
           .HasMaxLength(1000);

       entity.Property(l => l.City)
           .HasMaxLength(120); // conferir o valor exato usado em Professional.City/User.City e replicar

       entity.HasOne(l => l.Professional)
           .WithMany(p => p.Leads)
           .HasForeignKey(l => l.ProfessionalId)
           .OnDelete(DeleteBehavior.Restrict);

       entity.HasOne(l => l.Booking)
           .WithMany()
           .HasForeignKey(l => l.BookingId)
           .OnDelete(DeleteBehavior.Restrict)
           .IsRequired(false);
   });
   ```

   Observações:
   - `HasIndex(l => l.ProfessionalId)` é **não-único** (um profissional tem N leads) — só para performance de `GetByProfessionalIdAsync` (L04), mesmo raciocínio do índice não-único `IX_Favorites_ProfessionalId` já existente.
   - FK para `Booking` usa `WithMany()` sem nav collection do lado de `Booking` (mesma escolha já feita para `Favorite.Professional`) — `Booking` não precisa saber quantos `Lead`s apontam pra ele.
   - `DeleteBehavior.Restrict` nas duas FKs, consistente com a convenção do projeto inteiro (nada cascateia, exceto composições reais tipo `Professional → Services`).
   - Antes de fixar os `HasMaxLength` exatos de `ContactPhone`/`City`, ler o valor real usado em `User.Phone`/`Professional.Phone` e `Professional.City`/`User.City` no bloco de configuração desses entities e replicar (não inventar um número novo).

### Migração

```
dotnet ef migrations add AddLeads --project src/CleanersApi.Infrastructure --startup-project src/CleanersApi.Api --output-dir Persistence/Migrations
dotnet ef database update --project src/CleanersApi.Infrastructure --startup-project src/CleanersApi.Api
```

Conferir o `.Designer.cs` e o `CleanersApiDbContextModelSnapshot.cs` gerados — devem refletir exatamente a tabela `Leads` com `Id` (PK), `ProfessionalId`, `ContactName`, `ContactPhone`, `Message` (nullable), `City` (nullable), `Source` (int), `Status` (int), `BookingId` (nullable), `CreatedAt`, o índice não-único em `ProfessionalId`, e as duas FKs com `Restrict`.

## Critério de verificação

- `dotnet ef migrations add` roda sem erro e produz um único arquivo de migração coerente (sem alterações "fantasma" em outras tabelas).
- `dotnet ef database update` aplica com sucesso no banco local (`cleaners_dev`).
- Inspecionar a tabela `Leads` recém-criada no SQL Server (`PC_LIPE\SQLEXPRESS`) e conferir colunas/índices/FKs batem com a especificação acima.
