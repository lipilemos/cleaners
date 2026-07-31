# L18 — Frontend: i18n (pt-BR/en/es)

**Repo:** `cleaners` (frontend) · **Prioridade:** P0 · **Depende de:** L16, L17

## Objetivo

Nenhum texto hardcoded — toda chave nova usada pelos componentes de L14/L15/L16/L17 precisa existir nas três línguas suportadas (CLAUDE.md seção 10).

## Arquivos a modificar

- `apps/professional-portal/public/assets/i18n/pt-BR.json`
- `apps/professional-portal/public/assets/i18n/en.json`
- `apps/professional-portal/public/assets/i18n/es.json`

## Especificação técnica

Adicionar, nos três arquivos, a chave `portalToolbar.leadsLink` (junto às outras chaves de `portalToolbar` já existentes) e um novo namespace `leads`:

```jsonc
{
  "portalToolbar": {
    // ...chaves já existentes...
    "leadsLink": "Contatos", // en: "Contacts", es: "Contactos"
  },
  "leads": {
    "title": "Contatos",
    "newLeadButton": "Novo contato",
    "emptyColumn": "Nenhum contato nesta coluna",
    "column": {
      "new": "Novo",
      "inConversation": "Em conversa",
      "scheduled": "Agendado",
      "converted": "Convertido",
      "lost": "Perdido",
    },
    "source": {
      "landingPage": "Landing page",
      "adSite": "Site de anúncios",
      "form": "Formulário",
      "clientPortal": "Portal do usuário",
    },
    "form": {
      "contactNameLabel": "Nome do contato",
      "contactPhoneLabel": "Telefone",
      "messageLabel": "Mensagem / observação",
      "cityLabel": "Cidade",
      "sourceLabel": "Canal de origem",
      "bookingLabel": "Vincular a um agendamento",
      "saveButton": "Salvar",
      "cancelButton": "Cancelar",
      "deleteButton": "Excluir",
    },
    "loadErrorMessage": "Não foi possível carregar seus contatos.",
    "createErrorMessage": "Não foi possível criar o contato.",
    "updateErrorMessage": "Não foi possível salvar as alterações.",
    "moveErrorMessage": "Não foi possível mover o contato.",
    "deleteErrorMessage": "Não foi possível excluir o contato.",
  },
}
```

Traduzir o conteúdo acima para `en.json` (inglês) e `es.json` (espanhol) mantendo exatamente a mesma estrutura de chaves — só o valor muda. Conferir contra as chaves reais consumidas pelo código de L14–L17 (`leads.title`, `leads.newLeadButton`, `leads.column.<status>`, `leads.source.<source>`, `leads.emptyColumn`, `leads.*ErrorMessage`, `portalToolbar.leadsLink`) e ajustar/completar caso algum componente tenha introduzido uma chave a mais durante a implementação real (ex.: `aria-label`s adicionais).

## Critério de verificação

- Rodar `nx serve professional-portal`, abrir a tela "Contatos" nos três idiomas (trocar via `LanguageStore`/seletor de idioma já existente) e conferir que nenhum texto aparece como chave crua (ex. `leads.title` literal na tela) em nenhum dos três.
- Nenhuma string literal de UI ficou no `.ts`/`.html` dos componentes de L14–L17 — toda label passa por `| transloco`.
