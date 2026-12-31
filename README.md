# Picote

**Um app para muitos eventos, em que acessibilidade é regra de engenharia, não etapa final.**
Inscrição, agenda, ingresso que funciona sem internet, check-in por QR e um assistente de dúvidas, pensados primeiro para quem usa leitor de tela, Libras, cadeira de rodas ou fonte grande.

[![verificar](https://github.com/ccpnexatech/acessa-evento/actions/workflows/verificar.yml/badge.svg)](https://github.com/ccpnexatech/acessa-evento/actions/workflows/verificar.yml)
[![e2e-android](https://github.com/ccpnexatech/acessa-evento/actions/workflows/e2e-android.yml/badge.svg)](https://github.com/ccpnexatech/acessa-evento/actions/workflows/e2e-android.yml)

O repositório ainda se chama `acessa-evento`, o nome antigo do projeto ([ADR 0056](docs/adr/0056-picote-marca-artes-e-ciclo-do-evento.md)).

**Baixe o APK de preview** (Android, instalação direta) na página de [Releases](https://github.com/ccpnexatech/acessa-evento/releases).

<p align="center">
  <img src="docs/imagens/capa.png" width="720" alt="Três telas do app lado a lado. Agenda com o atalho do ingresso no topo, filtros de Libras, Legenda e Audiodescrição e a sessão de agora com selos de Libras e Legenda. Ingresso com o QR, o tipo Participante e o aviso Disponível sem internet. Credenciamento com o resultado Pode entrar e o aviso Precisa de intérprete de Libras, com a orientação de onde indicar o lugar.">
</p>

<p align="center"><a href="docs/telas.md">Ver todas as telas e fluxos</a></p>

## Por que existe

O Brasil tem **14,4 milhões de pessoas com deficiência** (IBGE, Censo 2022). Num evento, cada uma delas encontra uma sequência de pequenas barreiras: o formulário que o leitor de tela não lê, a programação em PDF, a fila que depende da internet do pavilhão, a palestra sem intérprete descoberta na hora.

Este projeto mostra, com código testado, como tirar essas barreiras do caminho. Comece pela [visão geral](docs/visao-geral.md).

## A jornada

| | Participante | Equipe do evento |
| --- | --- | --- |
| **Antes** | Encontra eventos "Com Libras", inscreve-se e diz, se quiser, que recurso precisa | Sabe quem pediu intérprete, legenda, audiodescrição ou acesso sem degraus |
| **No dia** | Vê na agenda só as sessões que consegue acompanhar; mostra o QR mesmo sem internet | Lê o QR sem internet e ouve "Pode entrar, precisa de intérprete de Libras" |
| **Dúvidas** | Assistente com respostas da organização, uma pergunta por tela, offline | Publica e corrige respostas; vê quais não ajudaram, sem saber quem perguntou |

<p align="center">
  <img src="docs/imagens/fluxo-inscricao.gif" width="260" alt="Animação da inscrição: lista de eventos com filtro Com Libras, escolha do ingresso com um lote esgotado riscado, pedido de intérprete de Libras, pagamento em ambiente de teste e a confirmação Você está no evento.">
  &nbsp;
  <img src="docs/imagens/fluxo-assistente.gif" width="260" alt="Animação do assistente: pergunta 1 de 2, Acessibilidade, Intérprete de Libras, a resposta revisada pela organização e a pergunta Isso respondeu sua dúvida.">
</p>

## Como é feito

```mermaid
flowchart LR
  App["App Expo<br/>offline-first"] -- "HTTPS + ETag<br/>filas idempotentes" --> API["API Node 22<br/>sem framework"]
  API --> DB[("PostgreSQL<br/>RLS + auditoria")]
  Equipe["App da equipe"] -. "QR Ed25519<br/>verificado sem rede" .- App
```

- **Nativo primeiro:** `node:http`, `node:test`, `node:crypto`. Terceiros só atrás de uma porta.
- **Offline onde importa:** agenda, ingresso, check-in e assistente.
- **Seguro no banco:** Row Level Security, dados sensíveis cifrados, auditoria encadeada.
- **Acessibilidade provada:** contraste testado nos tokens, lint próprio e auditor automático em 14 telas × 3 temas.
- **Testado como o usuário usa:** Detox no app nativo de release, com API e PostgreSQL de verdade, a cada PR.
- **Decisões escritas:** [34 ADRs](docs/adr/README.md), cada uma com o que se ganha e o que se paga.

Detalhes em [arquitetura](docs/arquitetura.md) e [acessibilidade](docs/acessibilidade.md).

## Caso de estudo: E2E nativo no Expo 58

**Contexto.** O app tinha 248 testes de componente, mas nenhum provava que o binário de release abre, faz login, inscreve e mostra o ingresso sem internet. Expo 58, React Native 0.88, nova arquitetura, sem `android/` no git (CNG).

**Problema.** O Detox oficialmente cobre até o RN 0.84, e o plugin da comunidade (`@config-plugins/detox`) parou no Expo 53: procura `proguard-android.txt`, enquanto o Expo 58 gera `proguard-android-optimize.txt`. No CI, três falhas em sequência:

1. O Gradle estourou memória no R8 e ainda compilava todos os módulos em debug para o teste.
2. O app abria e o Detox não conectava. O logcat mostrava `NoClassDefFoundError` em `kotlin.coroutines`: o R8 do release tinha removido o Kotlin que o APK de teste usa. Não era incompatibilidade do RN 0.88.
3. Um seletor por rótulo casava duas views no Android: o texto do rótulo e a descrição do campo.

**Decisão.** Um [config plugin próprio](apps/mobile/plugins/com-detox.js), ligado só com `E2E=1`, que injeta o runner, regras de keep do Kotlin e tráfego local sem TLS. O build da loja nunca leva nada disso. Tarefas Gradle só do `:app` e 6 GB de heap. Seletores por rótulo acessível mais o tipo da view, iguais aos testes de componente, porque o leitor de tela lê o mesmo rótulo. API e banco reais nos fluxos críticos ([ADR 0032](docs/adr/0032-e2e-nativo-com-detox.md)).

Depois, o CI passou a calcular a impressão digital do nativo (`@expo/fingerprint`). Se só o JavaScript mudou, ele reaproveita o APK em cache e troca apenas o bundle (`@expo/repack-app`), sem rodar o Gradle. A master sempre faz o build completo, como rede de segurança ([ADR 0034](docs/adr/0034-estrutura-do-ci-e-cache-do-nativo.md)).

**Resultado.** 3 de 3 jornadas verdes no emulador a cada PR. O job caiu de 14m49s para 3m51s quando o nativo não muda; o repack leva 28 s. Junto, a API ganhou limite de requisições por IP (429 com `Retry-After`, mais rígido no login), o passo que faltava para publicá-la ([ADR 0033](docs/adr/0033-limite-de-requisicoes-por-ip.md)). No iOS, as mesmas jornadas rodam no simulador num runner macOS, sem conta Apple; a do ingresso offline fica só no Android, porque o simulador não desliga a rede.

## Rodar

Requisitos: Node 22.18+ e Docker (ou PostgreSQL 14+).

```bash
npm install      # instala e liga os hooks do git
npm run dev      # banco, API, link público e app Expo, num comando
npm run verify   # lint, tipos, testes, segurança e integração
```

O `npm run dev` mostra um QR para abrir o app no celular, em qualquer rede. Roteiro completo em [teste manual](docs/teste-manual.md).

## Números

| | |
| --- | --- |
| Decisão do check-in sem internet | **2 ms** de mediana, lista de 3.000 pessoas |
| Auditoria de acessibilidade | **42 de 42** telas e temas sem violação |
| Recursos de acessibilidade | **8 de 8** implementados |
| Testes | **248** no app, **307** na API (113 contra PostgreSQL real), **3** jornadas Detox no app nativo |
| E2E no CI quando o PR só muda JavaScript | **4 min** (eram 15), reaproveitando o build nativo |

Como cada número foi medido, e o que ainda falta medir, em [impacto](docs/impacto.md).

## Documentação

| Para | Leia |
| --- | --- |
| Entender o problema e a proposta, sem código | [Visão geral](docs/visao-geral.md) · [Telas e fluxos](docs/telas.md) |
| Ver como as peças se encaixam | [Arquitetura](docs/arquitetura.md) · [API](docs/api.md) · [ADRs](docs/adr/README.md) |
| Saber o que o app garante em acessibilidade | [Acessibilidade](docs/acessibilidade.md) · [Revisão manual](docs/acessibilidade-revisao-manual.md) |
| Estudar, ensinar ou fazer um TCC | [Guia de estudo](docs/estudo.md) · [Referências](docs/referencias.md) |
| Rodar e testar à mão | [Teste manual](docs/teste-manual.md) |
| Ver o comportamento esperado | [`features/`](features) (Gherkin, pt-BR) |

## Estado

As 8 fases do MVP estão no código. Faltam a revisão manual com leitores de tela, o primeiro build pelo EAS, a API publicada e, principalmente, **o teste com pessoas com deficiência** ([pendências](docs/impacto.md#pendências)).

## Como contribuir

Commits em [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/); o hook de push roda `npm run verify` e o CI repete. Decisão nova vira ADR. Tela nova entra na [auditoria de acessibilidade](apps/mobile/src/testes/acessibilidade.test.tsx).

## Licença

[MIT](LICENSE): use, estude, modifique e redistribua, mantendo o aviso de autoria. Em trabalho acadêmico, cite pelo [`CITATION.cff`](CITATION.cff).

Feito por Caio César Passos Viana Ponte ([CCP NexaTech](https://github.com/ccpnexatech)), em Fortaleza.
