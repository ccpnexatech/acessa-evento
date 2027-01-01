# 11. Publicar

Publicar é pôr no ar **e conferir**. Sem a conferência, é só enviar.

## As três partes andam juntas

```mermaid
flowchart LR
  R["Ramo"] --> P["Pedido de mudança<br/>testes no GitHub"]
  P --> M["Principal"]
  M --> S["Servidor publica<br/>banco e dados iniciais"]
  S --> C["Conferir"]
  C --> T["Etiqueta da versão"] --> A["App para instalar"]
```

O banco e o servidor vão **antes** do app. Como o banco só ganha coisas novas, a versão antiga do app continua funcionando.

## Dois lugares, duas regras

| | Produção | Teste |
| --- | --- | --- |
| Para quê | o público | experimentar sem medo |
| Dados | eventos de demonstração do início e contas reais | 30 eventos inventados, e pessoas inventadas |
| Código fixo para entrar | nunca | só para contas de exemplo |

Dado falso em quantidade vai só para o teste ([ADR 0057](../adr/0057-banco-de-teste-separado-com-exemplos.md)).

## Antes

- [ ] `npm run verify` verde numa cópia limpa
- [ ] Testes do GitHub verdes, com o Android
- [ ] Telas comparadas com o desenho aprovado
- [ ] Migração nova testada no banco de teste
- [ ] Versão em `apps/mobile/app.json`

## Durante

1. Junte o pedido de mudança na principal. O servidor publica sozinho.
2. Veja o registro da publicação: a migração precisa aparecer como aplicada.
3. Crie a etiqueta: `git tag v2.0.0 && git push origin v2.0.0`, ou crie a versão pelo site do GitHub, em **Releases**, com uma etiqueta nova na principal.
4. O GitHub monta o app e cria a página de download.

## Depois

- [ ] `/saude` responde "ok"
- [ ] A lista de eventos abre
- [ ] O banco tem a migração nova
- [ ] O arquivo do app está na página de versões
- [ ] Nenhum erro novo no registro

## Como voltar atrás

- **Servidor:** publique de novo a versão anterior pelo painel.
- **Banco:** não volte. Crie uma migração nova que corrige.
- **App:** lance uma versão maior. Quem instalou não volta sozinho.

## As lojas

O arquivo da página de versões serve para **testar**. Para a loja do Android e para a da Apple, é preciso ter conta de desenvolvedor, chave de assinatura própria e enviar as respostas sobre dados. O passo a passo está em [versão Android](../release-android.md), e o do servidor em [publicar a API](../publicar-api.md).

## Exercício

A publicação terminou, `/saude` responde "ok", mas a lista de eventos dá erro. Qual é a primeira coisa a olhar?

<details>
<summary>Resposta</summary>

O registro do servidor no horário do erro. Um caso comum é a coluna nova existir, mas o servidor não ter permissão para ler. `/saude` só confere se o banco responde, não se cada tela funciona.

</details>

[Anterior](10-conformidade.md) · [Próxima: projeto final](12-projeto-final.md)
