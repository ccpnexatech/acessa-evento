# 0040. Registros de acesso do Marco Civil por 6 meses

- Status: Aceita
- Data: 2026-12-20

## Contexto

O Marco Civil da Internet (Lei 12.965/2014, art. 15) obriga o provedor de aplicação constituído como pessoa jurídica, com fins econômicos, a guardar por 6 meses os registros de acesso à aplicação: data e hora de uso a partir de um IP. Eles ficam em sigilo e só saem por ordem judicial (arts. 10 e 22). Até aqui a API só tinha os logs do Render, com prazo curto e sem a pessoa.

## Decisão

- **Tabela `registro_acesso`** com pessoa, IP (`inet`), tipo (`entrada` ou `uso`) e hora. Migração 0016.
- **O que grava:** toda entrada (troca do código por sessão) e o primeiro uso do dia de cada par pessoa e IP. O adaptador lembra em memória o que já gravou no dia, para não escrever a cada requisição. Se o banco falhar, a próxima requisição tenta de novo.
- **IP real:** o mesmo do limite por IP ([ADR 0033](0033-limite-de-requisicoes-por-ip.md)), último salto do `X-Forwarded-For` atrás do proxy. IP inválido não é gravado.
- **Sigilo no banco:** RLS ligada e nenhum `select` para `app_api`. A API grava pela função `registrar_acesso`, `security definer`. Só quem administra o banco lê, para atender ordem judicial.
- **Sem chave estrangeira para `pessoa`**, de propósito: excluir a conta não apaga o registro antes do prazo (LGPD, art. 16, I).
- **Expurgo de hora em hora**, junto da manutenção ([ADR 0012](0012-retencao-de-dados-5-anos-para-fiscais-30-dias-para-aces.md)): `expurgar_registros_acesso()` apaga o que passou de 6 meses.
- A política de privacidade diz o que é guardado, por quanto tempo e por quê.

## Consequências

**Ganhamos**
- Cumprimento do art. 15 sem dado a mais que o exigido: nada de rota, aparelho ou conteúdo.
- O registro sobrevive à exclusão da conta só pelo prazo legal.

**Pagamos**
- Uma escrita por pessoa, IP e dia, além das entradas.
- Pedido judicial é atendido por consulta manual no banco, sem tela.
