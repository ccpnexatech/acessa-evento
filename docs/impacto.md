# Impacto

Medido em 1º de janeiro de 2027, na versão 2.0.0. O que depende de aparelho ou de evento real está marcado como pendente, com o jeito de medir.

| Métrica | Resultado | Como foi medido |
| --- | --- | --- |
| Decisão do check-in sem internet | **mediana 2 ms, p95 2 ms** | `npm run medir -w apps/mobile`: 200 leituras com assinatura Ed25519 conferida e lista de 3.000 participantes, em Node no CI. No celular (Hermes, sem JIT) fica mais lento; a trava de regressão no CI é p95 abaixo de 250 ms. |
| Tempo da leitura até "Pode entrar" no aparelho | pendente | Cronômetro no celular da equipe, modo avião. Meta do plano: abaixo de 2 s. |
| Tempo de check-in antes (credenciamento atual) | pendente | Cronometrar a entrada do COCAL sem o app, para ter a linha de base. |
| Telas sem violação de acessibilidade | **53 telas e estados × 3 temas = 159 auditorias, 0 violações** | Auditor em `apps/mobile/src/testes`: nome e papel de cada controle, alvo de 48 pt, contraste de cada texto com o fundo real, nenhum texto cortado. Achou 2 problemas reais, corrigidos: estrela de favorito com 1,5:1 e cartões sem alvo mínimo. |
| Recursos de acessibilidade cobertos | **8 de 8 implementados**, 2 aguardando revisão no aparelho | Libras, legenda e audiodescrição (selos, filtros, pedido na inscrição, aviso à equipe); rota sem degraus; alto contraste (do sistema ou escolhido); reduzir movimento (as animações param); leitor de tela e fonte em 200% (testes automáticos; revisão manual em [revisão manual](acessibilidade-revisao-manual.md)). |
| Funciona sem internet | **agenda, ingresso, check-in e assistente** | Cenários das features com a rede desligada, nos testes do app. |
| Testes | **550 no app, 221 de unidade e 131 com banco de verdade na API, 49 no kit, 3 jornadas no app instalado** | `npm run verify` no hook de push e no CI; integração contra PostgreSQL real. |
| Sessões sem falha | pendente | Sentry, durante o teste com usuários (meta acima de 99,5%). |


## Pendências

- Revisão manual com VoiceOver, TalkBack, fonte em 200% e teclado externo: [acessibilidade-revisao-manual.md](acessibilidade-revisao-manual.md).
- Teste com pessoas com deficiência ([como fazer](estudo.md#pesquisa-com-pessoas)).
- Lojas: conta de desenvolvedor no Google e na Apple, chave de assinatura e respostas sobre dados ([release Android](release-android.md)). O APK de teste sai na página de versões.
- Cobrança de verdade, no lugar do pagamento simulado.
- Aviso com o app fechado e confirmação de entrada em tempo real.
