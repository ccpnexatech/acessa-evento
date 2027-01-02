# Guia para agentes de IA (e pessoas) no Picote

Este arquivo vale para qualquer ferramenta de IA que abrir o repositório (Claude Code, Copilot, Cursor, Codex...). O `CLAUDE.md` aponta para cá. As regras abaixo não são sugestão: o lint e os testes recusam o que foge delas. Quando um erro de lint citar um ADR, leia o ADR antes de contornar.

Não conhece o projeto? O [curso Picote 101](docs/curso/README.md) explica a ideia, as pessoas, a marca, o escopo e o código em 12 aulas.

## Antes de escrever código

1. **Leia antes de criar.** Procure se já existe a peça, a regra ou o formatador. A maior parte da bagunça que já tivemos foi código duplicado com nome diferente ([ADR 0041](docs/adr/0041-responsabilidade-por-arquivo-e-fronteiras-no-app.md)).
2. **Decisão nova vira ADR.** Se a mudança troca uma decisão registrada em `docs/adr/`, escreva um ADR novo que a substitui. ADR aceito não se edita.
3. **Comportamento novo começa no Gherkin** (`features/*.feature`, em pt-BR).
4. **Código, nomes, commits e textos em português do Brasil.** Commits seguem Conventional Commits (o hook `commit-msg` recusa o resto).
5. **Expo muda a cada SDK.** Para qualquer API do Expo ou do React Native, siga `apps/mobile/AGENTS.md`: leia a versão em `package.json` e a documentação daquela versão, não a memória.

## Onde cada coisa mora

```
apps/api/                 Node 22 sem framework (ADR 0014)
  src/modules/<m>/domain        regras puras, sem I/O
  src/modules/<m>/application   casos de uso e portas
  src/modules/<m>/adapters      HTTP e Postgres
apps/mobile/src/
  app/                    rotas do Expo Router: finas, só parâmetros, provedores e navegação
  features/<x>/           um fluxo do produto (agenda, inscricao, abertura, organizar, perfil...)
  shared/<assunto>/       o que mais de uma feature usa, por assunto
packages/ui/              kit Acessa UI: única fonte de cor, tipo, ícone e peça visual (ADR 0039)
packages/tokens/          espaço, raio e tamanho; as cores são escritas pelo kit
```

### Quem pode importar quem (o lint confere)

| De | Pode importar | Não pode |
| --- | --- | --- |
| `app/` | `features`, `shared`, kit | `fixtures` |
| `features/<x>/` | a própria feature, `shared`, kit | **outra feature**, `fixtures` |
| `shared/` | `shared`, kit | `features`, `app` |
| `packages/ui` | `tokens`, React Native | o app, módulos do Expo |

**Duas features precisam da mesma coisa?** Ela sobe para `shared/<assunto>/`. Se for peça visual genérica (botão, chip, cartão), sobe para o kit. Nunca importe de uma feature vizinha.

O que já está em `shared` (procure aqui antes de escrever):

| Pasta | Para quê |
| --- | --- |
| `shared/api` | cliente HTTP (`cliente.ts`), tipos do requisitor (`tipos.ts`), `ErroApi`, `semRede`, `falhaTemporaria` (`erros.ts`) |
| `shared/sessao` | sessão (`ProvedorSessao` e `useEstadoDaSessao`), API de acesso, armazenamento seguro do token e `useVoltarAoDestino` |
| `shared/portao` | token e verificador do QR, câmera do leitor, rótulos de categoria e recurso, vibração da leitura, `usePacoteDoPortao` (pacote do evento e fila do leitor e do credenciamento, com `useBaixaDoPacote`, `useEnvioDaFila` e `pacote.ts`), `FilaDoPortao` (fila offline genérica), `base64url.ts`, telas e peças comuns do portão |
| `shared/formato.ts` | `reais`, `periodo`, `periodoCurto`, `horaCurta`, `quando` |
| `shared/texto.ts` | `semAcento`, para buscas que acham "Ceará" digitando "ceara" |
| `shared/armazenamento` | cofre local (arquivos) |
| `shared/termos` | termos e privacidade (texto e tela) e `AssuntoQueAbre` |
| `shared/erros` | relator de erros (Sentry sem SDK: `dsn.ts`, `envelope.ts`), `TelaErro` e `LimiteDeErro` (o `ErrorBoundary` das rotas) |
| `shared/kit` | fiação do kit no aparelho: vibração (expo-haptics) e fontes |
| `shared/aparelho` | brilho da tela |
| `shared/compartilhar` | link público do evento e o menu de compartilhar do celular (ADR 0047) |
| `shared/vitrine` | categorias e recursos dos eventos (`vocabulario.ts`) e interesses guardados no aparelho (`useInteresses`) |
| `shared/evento` | dias e horas como se fala (`datas.ts`), `quantoFalta`, `haQuantoTempo`, bilhete do evento, `NomePorExtenso` (repete fora da arte para letra grande), faixa de dias, mapa |
| `shared/participacao` | salvar, desistir, opinar e avisos do participante, e para onde o dinheiro volta |
| `shared/chamados` | chamar a equipe e conversar com ela no dia do evento (ADR 0061): API, tipos e `emQueLugar` |
| `shared/navegacao` | as abas do app, o rodapé flutuante ligado às rotas (ADR 0049) e `PilhaDoApp` (as rotas e quem pode abrir cada uma) |
| `shared/qr`, `shared/hooks` | desenho do QR, `useCarga`, `useAdiado`, `useDeTempoEmTempo` (repete enquanto a tela está aberta), `usePuxar` (puxar para atualizar), `useEnvio` (enviando e erro de um envio), `useEscolhaGuardada` (escolha guardada no cofre), `useTentarDeNovo` (de novo ao voltar ao app e a cada 30 s sem rede), `useDestinoGuardado`, `useAnunciarAoMudar` |

## Um papel por arquivo, e o nome diz o papel

Todo arquivo do app, do kit e da API tem **até 50 linhas de código**; linha em branco e comentário não contam, e testes e fixtures ficam de fora ([ADR 0054](docs/adr/0054-arquivos-de-ate-50-linhas.md), [ADR 0055](docs/adr/0055-api-com-nomes-por-extenso-e-arquivos-de-ate-50-linhas.md)). Passou? Divida pelo papel: o provedor fica com o contexto e o estado vai para `useEstado<Nome>.ts`; regra pura vai para um arquivo por assunto; parte de tela vira peça com nome.

Nome de variável, parâmetro e função vai por extenso, em português: `falha` no `catch`, `candidata` no `find`, `servidor` no teste. O lint recusa nome de uma letra no app, no kit e no código da API ([ADR 0053](docs/adr/0053-nomes-por-extenso.md)); só o `_` do parâmetro ignorado passa.

Na API, cada caso de uso é uma função que recebe as dependências primeiro, num arquivo por assunto; a classe `<Modulo>Servico` é só a fachada (`classeDeFachada`, em `shared/dominio/ligado.ts`). O repositório Postgres se divide por área (`Pick<Repositorio, ...>`), e a rota com sessão usa `rotaDaPessoa` ([ADR 0055](docs/adr/0055-api-com-nomes-por-extenso-e-arquivos-de-ate-50-linhas.md)).

Dentro de `features/<x>/`:

| Arquivo | O que tem | O que não tem |
| --- | --- | --- |
| `Tela<Nome>.tsx` | **uma** tela, que recebe navegação e portas por props | outra tela, chamada HTTP direta, regra de negócio |
| `Fluxo<Nome>.tsx` | tela com passos e estado próprio | os passos, que ficam em `etapas.tsx` (`Etapa<Nome>`) |
| `Provedor<Nome>.tsx` | contexto React e o hook `use<Nome>` | JSX de tela, estado e efeitos (vão para `useEstado<Nome>.ts`) |
| `<Peca>.tsx` (ex.: `CartaoAtividade.tsx`) | **uma** peça visual só desta feature, feita com o kit e com o nome do que exporta ([ADR 0051](docs/adr/0051-agenda-do-design-e-pecas-em-arquivos-proprios.md)). O `componentes.tsx` antigo de cada feature se divide assim quando ela é redesenhada | peça genérica (essa vai para o kit) |
| `modelo.ts` | tipos e regras puras | React, I/O, `fetch` |
| `api.ts` | chamadas HTTP da feature | tipos de domínio, formatação, cofre |
| `sincronizacao.ts`, `fila.ts` | cópia offline e fila de reenvio | tela |
| `fixtures.ts` | dado de teste | nada que o app use |
| `<arquivo>.test.ts(x)` | o teste, ao lado do arquivo testado | |

A regra `arquitetura/uma-tela-por-arquivo` recusa um arquivo com duas telas ou com nome diferente da tela que exporta.

## Interface: só pelo kit

O que a tela mostra segue o quadro aprovado ([ADR 0058](docs/adr/0058-telas-pelo-quadro-aprovado.md)). O que o servidor não faz não aparece.

- Importe tudo de `@acessa-evento/ui`. Nunca de `packages/ui/src/...` nem de um atalho local.
- Nada de `Text`, `Pressable`, `TextInput`, `Image`, `Modal`... do React Native: use `Texto`, `Tocavel`, `CampoTexto`, `Foto`, `ConfirmacaoDestrutiva`.
- **Estilo com Tailwind** (NativeWind, [ADR 0049](docs/adr/0049-tailwind-com-nativewind-e-rodape-flutuante.md)): em código novo, `className` com as classes do preset do kit (`bg-superficie`, `text-texto-suave`, `rounded-cartao`, `shadow-flutuante`, `font-negrito`). Nada de `StyleSheet.create` nem de arquivo de estilo; as telas antigas com `style` passam para classes quando forem redesenhadas.
- Cor só pela cartela: pelas classes do preset ou, onde a peça pede valor (ícone, ondulação), `const { cartela } = useTema()` e os papéis (`texto`, `marca`, `superficie`...). Nada de hex solto, nada de `cores.ink900` (nomes antigos).
- Tipo só pelas variantes do `<Texto>`. Nada de `fontSize`, `fontWeight`, `fontFamily`, `lineHeight`.
- **Movimento só pelas peças do kit** (`Anima`, `Transita`, `Dobra`, `DoisLados`), com os nomes de `movimento/movimentos.ts`, que repetem o protótipo (ADR 0060). Nada de `entering` nem de `withTiming` solto na tela. Quem pediu menos movimento vê parado, sem a tela precisar tratar.
- **Texto em desenho de tamanho fixo** usa `teto` no `<Texto>`: o nome cresce até caber, e a tela repete por extenso para quem usa letra maior.
- **Confira em 320 de largura e com letra muito grande** antes de dar uma tela por pronta.
- Peça nova do kit: `packages/ui/src/componentes/<papel>/<Nome>.tsx` (`base`, `acoes`, `formulario`, `estrutura`, `feedback`, `pessoas`), exportada em `src/index.ts` e coberta em `kit.test.tsx`. Detalhes no [README do kit](packages/ui/README.md).

## Banco

Mudança no banco é uma migração **nova** em `apps/api/db/migracoes`, que só acrescenta. Coluna nova precisa de `grant` para `app_api`. Semente roda a cada publicação: tem de poder rodar duas vezes sem sobrar nada. Dado falso em quantidade vai só para o banco de teste ([ADR 0057](docs/adr/0057-banco-de-teste-separado-com-exemplos.md)).

## Acessibilidade não é opcional

Todo toque tem papel e nome, todo campo tem rótulo visível, toda imagem tem descrição, cor nunca é o único sinal e vibração nunca é o único aviso ([ADR 0020](docs/adr/0020-acessibilidade-verificada-na-escrita-e-nos-testes.md)). O lint (`tools/eslint/acessibilidade.mjs`) e `src/testes/acessibilidade.test.tsx` conferem.

## Antes de dizer que terminou

```bash
npm run lint        # inclui acessibilidade e fronteiras
npm run typecheck
npm test            # ou só o workspace: npm test -w apps/mobile
npm run verify      # o mesmo portão do pre-push e do CI
```

Se um teste falhar, rode de novo só o que falhou enquanto corrige. Não desligue regra de lint nem pule teste para ficar verde: mude o código ou escreva o ADR que muda a regra.

## O que a IA não faz neste projeto

- O assistente do app é um grafo de decisão revisado pela organização, **sem IA** ([ADR 0008](docs/adr/0008-assistente-guiado-por-grafo-de-decisao-sem-ia.md)). Não troque por chamada a modelo de linguagem.
- As gravuras antigas saíram do app (ADR 0060). O pacote ficou guardado: elas são arte generativa em código, sem IA geradora de imagem (`packages/xilos/README.md`).
- Não gere dado pessoal real em fixture ou semente.
