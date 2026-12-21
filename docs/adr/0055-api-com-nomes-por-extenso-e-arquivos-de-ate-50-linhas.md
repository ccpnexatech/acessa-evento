# 0055. API com nomes por extenso e arquivos de até 50 linhas

- Status: Aceita
- Data: 2026-12-21
- Estende: [ADR 0053](0053-nomes-por-extenso.md) e [ADR 0054](0054-arquivos-de-ate-50-linhas.md), que valiam só para o app e o kit

## Contexto

O ADR 0054 deixou a API para depois. Ela tinha 42 arquivos acima de 50 linhas (o maior, o repositório da feira, com 193) e 407 nomes de uma letra no código de produção: `tx`, `req`, `ctx`, `p`, `s`, `l`, `r`, `v`, `d`. As classes de serviço juntavam todos os casos de uso de um módulo num arquivo só (o da feira tinha 270 linhas), e três módulos repetiam o mesmo ajudante de rota com sessão.

## Decisão

- Os ADRs 0053 e 0054 passam a valer para `apps/api/src`. O lint cobra `id-length` e `max-lines` também ali (`eslint.config.mjs`). Os testes ficam de fora das duas regras por enquanto (ver Consequências).
- Cada camada se divide pelo papel:
  - **domínio**: um arquivo por assunto (`tema.ts`, `equipe.ts`, `contratos.ts`), e o arquivo antigo do módulo (`domain/feira.ts`, `domain/organizacao.ts`...) só reexporta, para quem importa dele não mudar;
  - **aplicação**: cada caso de uso é uma função que recebe as dependências primeiro (`emitirCredencial(dependencias, pessoaId, slug, corpo)`), num arquivo por assunto. A classe que as rotas usam (`FeiraServico`, `AcessosServico`, `OrganizacaoServico`) é uma fachada feita com `classeDeFachada(CASOS)`, de `shared/dominio/ligado.ts`, e continua com os mesmos métodos;
  - **portas e modelos**: `portas.ts` (repositório e dependências) e `modelos.ts` (o que se lê e devolve), reexportados pelo arquivo do caso de uso;
  - **Postgres**: o repositório se divide por área, cada parte devolvendo `Pick<Repositorio..., 'a' | 'b'>`, e `repositorio.ts` junta as partes. A consulta com o contexto da pessoa (`lerCom`) mora em `shared/db/ler.ts`;
  - **HTTP**: a rota que exige sessão usa `rotaDaPessoa` e `semConteudo`, de `shared/http/rota-da-pessoa.ts`.
- Regra de negócio que estava no caso de uso sobe para o domínio quando é pura (por exemplo, `pendenciasDoExpositor`, a lista do que falta no portal).

## Consequências

**Ganhamos**
- A API se lê como o app: cada arquivo cabe numa tela e tem um nome que diz o que faz.
- Um caso de uso novo é uma função num arquivo do assunto e uma linha em `CASOS`, sem crescer uma classe.

**Pagamos**
- Muitos arquivos novos, e o caminho de quem procura "onde está o `reservar`" passa pela fachada.
- Os testes da API ainda têm 476 nomes curtos (`t`, `r`, `s`...). Eles entram na regra quando cada arquivo de teste for mexido; o objetivo é ligar `id-length` também para `apps/api/**/*.test.ts` e `apps/api/test/**` quando chegarem a zero.
