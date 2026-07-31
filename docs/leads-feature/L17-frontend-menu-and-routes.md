# L17 — Frontend: menu e rotas

**Repo:** `cleaners` (frontend) · **Prioridade:** P0 · **Depende de:** L16

## Objetivo

Tornar a feature acessível: nova entrada de rota lazy-loaded + novo link no menu do `professional-portal`.

## Arquivos a modificar

- `apps/professional-portal/src/app/app.routes.ts`
- `apps/professional-portal/src/app/core/shell/portal-toolbar/portal-toolbar.component.html`

## Especificação técnica

### `app.routes.ts`

Adicionar uma entrada irmã das já existentes (`availability`, `incoming-bookings`, `reviews-received`, `professional-profile`), mesma forma exata:

```typescript
{
  path: 'leads',
  canActivate: [authGuard],
  loadChildren: () =>
    import('./features/leads/leads.routes').then((m) => m.leadsRoutes),
},
```

### `portal-toolbar.component.html`

Adicionar um novo link, mesma estrutura dos outros `<a mat-button>` já existentes (posição sugerida: entre "Pedidos" (`incoming-bookings`) e "Avaliações" (`reviews-received`), já que "Contatos" é conceitualmente um passo anterior a virar um pedido — mas a posição exata é uma decisão de UX menor, ajustar se fizer mais sentido em outro lugar):

```html
<a
  mat-button
  type="button"
  routerLink="/leads"
  routerLinkActive="portal-toolbar__link--active"
>
  {{ 'portalToolbar.leadsLink' | transloco }}
</a>
```

## Critério de verificação

- Logado como `Professional`, o novo link aparece no toolbar em todas as telas do `professional-portal` (o toolbar é compartilhado entre features).
- Clicar no link navega para `/leads` e carrega `LeadsComponent` (lazy).
- Deslogado, acessar `/leads` diretamente redireciona para o login (via `authGuard`, mesmo comportamento das outras rotas).
- Logado como `User` tentando acessar `/leads` do `professional-portal`: mesmo comportamento de qualquer outra rota do portal (guard de tipo de conta redireciona para o login do portal — não é uma regra nova desta feature, só confirmar que nada quebrou).
