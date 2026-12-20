# 0041. Uma responsabilidade por arquivo e fronteiras verificadas no app

- Status: Aceita
- Data: 2026-12-20
- Detalha: [0019](0019-expo-router.md), [0039](0039-kit-de-interface-em-pacote-proprio-com-cartela-gerada.md)

## Contexto

Depois da migração para o kit (PRs 22 a 26), o app funcionava, mas a divisão de responsabilidades tinha se perdido. Uma revisão encontrou:

- **Três caminhos para o mesmo kit.** `shared/ui/componentes`, `shared/ui/Tocavel` e `shared/tema/TemaProvider` só reexportavam `@acessa-evento/ui`. Havia arquivo importando a mesma peça pelos dois lados.
- **Features importando umas às outras.** `acessos` dependia de seis arquivos de `credenciamento`; `inscricao` usava o `Chip` da agenda; `areas` usava rótulos de `acessos`; `acesso` usava `termos`.
- **Dependência invertida.** `shared/sessao` importava `features/acesso`.
- **Duplicação com regra diferente.** Dois `semConexao` com o mesmo nome e regras distintas (um aceitava 5xx, o outro não), dois `reais`, dois `periodo`, três formatadores de hora e duas vibrações com `expo-haptics`.
- **Arquivo com mais de um papel.** `areas/api.ts` tinha chamadas HTTP, tipos, regras de papel, formatação e cópia offline. `areas/telas.tsx` redefinia `Secao`, `Cartao` e `Carregando` por cima do kit.
- **Dois jeitos de ler cor.** Seis telas liam `cores.ink900`, os nomes antigos, e o resto lia a cartela.
- **Código morto.** `BoasVindasScreen`, sem rota desde a abertura nova.
- **Nada disso era verificado.** O lint protegia a acessibilidade e o kit, mas não as fronteiras. E as instruções para agentes de IA eram só o texto genérico do Expo, sem as regras do projeto. Cada sessão de IA recriava a mistura.

## Decisão

**1. Onde cada coisa mora.**

| Pasta | Responsabilidade | Pode importar |
| --- | --- | --- |
| `apps/mobile/src/app/` | Rotas finas: lê parâmetros, liga provedores e adaptadores, navega | `features`, `shared`, kit |
| `apps/mobile/src/features/<x>/` | Um fluxo do produto: telas, regras e sincronização dele | a própria feature, `shared`, kit |
| `apps/mobile/src/shared/<assunto>/` | O que duas ou mais features usam, agrupado por assunto | `shared`, kit |
| `packages/ui/` | Kit: cor, tipo, ícone e peças genéricas | `tokens` e React Native; nunca o app |

O que uma segunda feature precisar sobe para `shared` (ou para o kit, se for peça visual genérica). Uma feature nunca importa outra.

**2. Um papel por arquivo, com nome que diz o papel.**

| Arquivo | Papel |
| --- | --- |
| `Tela<Nome>.tsx` | Uma tela; recebe navegação e portas por props |
| `Fluxo<Nome>.tsx` | Tela com passos e estado próprio; os passos ficam em `etapas.tsx` |
| `Provedor<Nome>.tsx` | Contexto React com o estado da feature e o hook `use<Nome>` |
| `componentes.tsx` | Peças visuais só desta feature, montadas com o kit |
| `modelo.ts` | Tipos e regras puras, sem I/O nem React |
| `api.ts` | Chamadas HTTP da feature, só isso |
| `sincronizacao.ts`, `fila.ts` | Cópia offline e fila de reenvio |
| `fixtures.ts` | Dado de teste; nunca importado pelo app |

**3. No kit, uma peça por arquivo, agrupada pelo papel:** `base/`, `acoes/`, `formulario/`, `estrutura/`, `feedback/` e `pessoas/`. O app importa só de `@acessa-evento/ui`.

**4. As fronteiras viram lint.** `eslint.config.mjs` recusa feature importando feature, `shared` importando feature ou rota, `fixtures` fora de teste, import por dentro do kit, o kit importando o app ou o Expo e os nomes antigos de cor. A regra própria `arquitetura/uma-tela-por-arquivo` (`tools/eslint/arquitetura.mjs`) recusa arquivo com duas telas ou com nome diferente da tela que exporta.

**5. Instruções para agentes de IA na raiz.** `AGENTS.md` resume estas regras e o fluxo de trabalho, e `CLAUDE.md` aponta para ele. Qualquer ferramenta de IA que abra o repositório lê a mesma regra que o lint aplica.

## Consequências

- **Ganha:** cada pergunta ("onde está a regra da meia?", "quem chama a API de áreas?") tem um arquivo só como resposta. Mudar uma regra de formatação ou de rede muda em um lugar. Uma IA ou uma pessoa nova erra menos, e quando erra o lint diz onde.
- **Paga:** mais arquivos, e subir código para `shared` antes de reaproveitar. Um rótulo usado por duas features passa a morar longe das duas.
- **Exceção consciente:** arquivos `.test` e `fixtures.ts` podem compor dados de outras features, porque teste não vai para o aparelho.

## Alternativas consideradas

- **`index.ts` público por feature, com import cruzado só por ele.** Reduz o acoplamento, mas ainda deixa `acessos` depender de `credenciamento` inteiro. A regra "sobe para shared" é mais simples de explicar e de checar.
- **Plugin de fronteiras (eslint-plugin-boundaries).** Faz o mesmo com mais configuração e uma dependência a mais. O `no-restricted-imports` nativo bastou ([ADR 0014](0014-api-em-node-nativo.md): nativo primeiro).
