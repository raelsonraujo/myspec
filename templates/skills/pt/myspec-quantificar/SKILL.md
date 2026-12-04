---
name: myspec-quantificar
description: Mede as métricas de qualidade definidas pelos arquivos de métrica aprovados pelo desenvolvedor em minhas-specs/metricas no projeto como um todo, julga os resultados frente a seus portões e transforma as áreas mais fracas em oportunidades de melhoria priorizadas que podem originar novas specs. Use para medição geral de qualidade, análise de métricas ou prioridades baseadas nelas. Use myspec-auditar para conformidade com as regras do repositório.
---

# Myspec Quantificar

Meça as métricas de qualidade aprovadas no projeto inteiro e transforme as áreas mais fracas em oportunidades priorizadas de melhoria. Use `{{skill:myspec-inspecionar}}` para avaliar uma spec e `{{skill:myspec-auditar}}` para revisar a conformidade com as regras do repositório.

> **Comandos da CLI:** cada comando tem dois nomes válidos: o em inglês responde em inglês, e o em português responde em português. `gate` ou `portao`, `finish` ou `finalizar`, `activate` ou `ativar`, `approve` ou `aprovar`, `check-patch` ou `conferir-correcao`, `rule` ou `regra`, `metric` ou `metrica`.

## Portão de orientações

Leia toda regra em `minhas-specs/praticas-de-codigo/`, `minhas-specs/orientacoes-gerais/` e `minhas-specs/arquitetura/` (rode `myspec regra -f`). Trate documentos aplicáveis com `Status: Aprovado` como obrigatórios; exponha conflitos com instruções de maior prioridade.

## Fluxo

1. Leia toda métrica em `minhas-specs/metricas/` (rode `myspec metrica -f`, ou `myspec metrica` / `myspec metrica <nome>`). Apenas arquivos com `Status: Aprovado` e definição completa são medidos; nunca invente ou adote métricas não definidas. Se não houver nenhuma aprovada (ou existir apenas o legado `minhas-specs/ferramentas.md`), pare e recomende `{{skill:myspec-configurar}}`.
2. Execute **`myspec gate --project`** para rodar de forma determinística os comandos aprovados de build/teste e as métricas no projeto inteiro, julgar `## Portões` aplicáveis ao projeto e ler relatórios estruturados (Cobertura XML, SARIF, TRX, Stryker JSON, JSON genérico). Para métricas aprovadas com relatório personalizado (como benchmarks), execute o comando documentado uma vez e leia o caminho do resultado diretamente.
3. Trate testes falhos ou ignorados como achados; nunca apresente execuções falhas como verificação limpa. Nunca instale, chute ou substitua ferramentas indisponíveis — marque seções incompletas com clareza.
4. Mapeie pontos críticos às specs em `minhas-specs/specs/` cuja árvore de arquivos cubra o código (via `myspec <id> ler -ft`) (quando houver) e compare totais com `minhas-specs/relatorios/relatorio-de-qualidade.md` anterior (se existir).
5. Salve `minhas-specs/relatorios/relatorio-de-qualidade.md` com [assets/modelo-de-relatorio-de-qualidade.md](assets/modelo-de-relatorio-de-qualidade.md), registrando comandos exatos, versões, exclusões, quebras por projeto/módulo, resultados dos portões e oportunidades priorizadas:
   - Prioridade: violações de portão `Bloqueante` → violações de `Atenção` → piores pontos críticos (especialmente código que implementa CAs de specs).
   - Para cada oportunidade, informe código afetado, spec relacionada (se houver), ponto concreto de melhoria, efeito esperado na métrica (sem prometer valores exatos futuros) e próximo skill sugerido (`{{skill:myspec-prescrever}}` por padrão, ou `{{skill:myspec-corrigir}}` somente se elegível nos portões de correção e de specs finalizadas).
6. Retorne caminho do relatório, destaques das métricas e oportunidades priorizadas. Não edite código nem crie specs.
