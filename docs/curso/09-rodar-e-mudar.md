# 9. Rodar, mudar e testar

## Rodar

Você precisa do Node 22.18 ou mais novo, e do Docker ou do PostgreSQL.

```bash
git clone https://github.com/ccpnexatech/acessa-evento.git
cd acessa-evento
npm install
npm run dev
```

O último comando sobe banco, servidor e app, e mostra um código para abrir no celular. O código de acesso à conta aparece no próprio terminal. Detalhes no [teste manual](../teste-manual.md).

## Sua primeira mudança

Vamos mudar um texto. O caminho é o mesmo para mudanças grandes.

1. **Crie um ramo:** `git switch -c docs/minha-mudanca`.
2. **Ache o texto:** `grep -rn "Funciona sem internet" apps/mobile/src`.
3. **Leia a frase de teste** em [`features/04`](../../features/04-ingresso-e-credenciamento.feature). Se o comportamento muda, a frase muda primeiro.
4. **Mude o texto** e o teste ao lado do arquivo.
5. **Confira tudo:** `npm run verify`.
6. **Guarde:** `git commit -m "fix(app): deixa claro que o ingresso abre sem rede"`.

O projeto recusa mensagem fora do padrão, botão sem nome, cor solta e arquivo comprido. Não é implicância: cada recusa aponta a decisão que a explica.

## O que é testado

| Conferência | O que pega |
| --- | --- |
| Regras de escrita | botão sem nome, imagem sem descrição, cor solta |
| Testes de servidor e de tela | comportamento que mudou sem querer |
| Auditoria de acessibilidade | 53 telas e estados em 3 temas: 159 conferências |
| Testes com banco de verdade | vaga duplicada, dado de outra pessoa |
| App instalado no Android e no iPhone | entrar, inscrever-se e abrir o ingresso |
| Segurança | biblioteca com falha grave, segredo no código |

Nenhuma delas diz se a tela é bonita, se a frase é clara ou se uma pessoa cega consegue usar. Isso só gente responde.

## Quando der errado

| Você vê | Faça |
| --- | --- |
| "passou de 50 linhas" | divida pelo papel de cada parte, sem juntar linhas |
| erro que cita um ADR | leia o ADR antes de contornar |
| teste que falha só às vezes | procure relógio, ordem ou espera fixa |
| servidor não abre | veja se o Docker está ligado |

## Mudanças no banco

- Crie um arquivo **novo** em `apps/api/db/migracoes`. Nunca edite um que já foi publicado.
- Só acrescente. Quem está com a versão antiga do app usa o mesmo banco.
- Coluna nova precisa de permissão para o servidor ler e escrever.
- Os dados iniciais precisam poder rodar duas vezes.

## Exercício

Sem mudar nada, tire o nome de um botão e rode `npm run lint`. O que aparece?

<details>
<summary>Resposta</summary>

A conferência falha e diz que o toque precisa de nome para o leitor de tela. Desfaça com `git restore`.

</details>

[Anterior](08-por-dentro.md) · [Próxima: conformidade](10-conformidade.md)
