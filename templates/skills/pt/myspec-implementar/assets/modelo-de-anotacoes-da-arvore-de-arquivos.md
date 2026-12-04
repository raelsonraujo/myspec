# Anotações da árvore de arquivos

## Responsabilidades dos arquivos

- `src/pedidos.ts` centraliza a validação para todos os pontos de entrada do serviço de pedidos.

## Cobertura dos critérios de aceitação

- `CA-01` corresponde a `src/pedidos.ts`. Verifique em `test/pedidos.test.ts` que pedidos inválidos nunca são salvos.

## Decisões estruturais

- Mantenha a validação na fronteira do serviço de pedidos para aplicar as mesmas verificações em todos os pontos de entrada.
