#!/usr/bin/env node
// Gera libs/shared/data-access/src/generated/api-types.ts a partir do OpenAPI
// exposto pela API .NET (repo cleaners-api, Microsoft.AspNetCore.OpenApi). Nunca editar o
// arquivo gerado à mão — ver CLAUDE.md secao 6.2.
//
// Uso:
//   CLEANERS_API_OPENAPI_URL=https://localhost:5001/openapi/v1.json npm run api-types:generate
//
// O endpoint só fica disponível com a API rodando em ambiente de desenvolvimento
// (app.MapOpenApi(), Program.cs). Os DTOs em libs/shared/data-access ainda são escritos
// manualmente contra libs/shared/models como stub temporário (ver TASKS.md T07/T11-T14) —
// este script existe para o dia em que a geração automática for adotada de fato.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';

const OPENAPI_URL =
  process.env.CLEANERS_API_OPENAPI_URL ??
  'http://localhost:5001/openapi/v1.json';

const OUTPUT_PATH = fileURLToPath(
  new URL(
    '../../libs/shared/data-access/src/generated/api-types.ts',
    import.meta.url,
  ),
);

async function main() {
  console.log(`Gerando tipos a partir de ${OPENAPI_URL}...`);

  const ast = await openapiTS(new URL(OPENAPI_URL));
  const contents = astToString(ast);

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(
    OUTPUT_PATH,
    `// Arquivo gerado automaticamente por tools/api-types/generate.mjs — não editar à mão.\n\n${contents}`,
  );

  console.log(`Tipos gerados em ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error('Falha ao gerar tipos do OpenAPI:', error.message);
  console.error(
    'O backend (cleaners-api) precisa expor /openapi/v1.json com a API rodando em Development localmente, ou acessível via CLEANERS_API_OPENAPI_URL.',
  );
  process.exit(1);
});
