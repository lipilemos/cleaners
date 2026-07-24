// Muitos campos numéricos do schema gerado (api-types.ts) vêm tipados `number | string` — o gerador
// OpenAPI do .NET (Microsoft.AspNetCore.OpenApi) declara esses campos como `type: ["number", "string"]`
// por permissividade do schema, mas o backend sempre serializa JSON number de fato. Normalizamos aqui
// para nunca propagar essa ambiguidade para os models de domínio.
export function toNumber(value: number | string): number {
  return typeof value === 'number' ? value : Number(value);
}
