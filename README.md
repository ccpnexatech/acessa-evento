# Picote

**Um app para muitos eventos, em que acessibilidade é regra de engenharia, não etapa final.**
Inscrição, agenda, ingresso que funciona sem internet, check-in por QR e um assistente de dúvidas, pensados primeiro para quem usa leitor de tela, Libras, cadeira de rodas ou fonte grande.

[![verificar](https://github.com/ccpnexatech/Picote/actions/workflows/verificar.yml/badge.svg)](https://github.com/ccpnexatech/Picote/actions/workflows/verificar.yml)
[![e2e-android](https://github.com/ccpnexatech/Picote/actions/workflows/e2e-android.yml/badge.svg)](https://github.com/ccpnexatech/Picote/actions/workflows/e2e-android.yml)

O projeto se chamava Acessa Evento. O nome antigo continua nos pacotes internos, no endereço do servidor e no identificador do app, para não quebrar o que já está instalado ([ADR 0056](docs/adr/0056-picote-marca-artes-e-ciclo-do-evento.md)).

**Baixe o APK de preview** (Android, instalação direta) na página de [Releases](https://github.com/ccpnexatech/Picote/releases).

<p align="center">
  <img src="docs/imagens/capa.png" width="760" alt="Quatro telas do Picote: a abertura com o sol laranja, a lista de eventos por dia, um ingresso com QR e o aviso verde Pode entrar.">
</p>

<p align="center"><b><a href="docs/curso/README.md">Comece pelo curso Picote 101</a></b> · <a href="docs/telas.md">Ver as telas</a></p>

## Por que existe

O Brasil tem **14,4 milhões de pessoas com deficiência** (IBGE, Censo 2022). Num evento, cada uma delas encontra uma sequência de pequenas barreiras: o formulário que o leitor de tela não lê, a programação em PDF, a fila que depende da internet do pavilhão, a palestra sem intérprete descoberta na hora.

Este projeto mostra, com código testado, como tirar essas barreiras do caminho. Comece pela [visão geral](docs/visao-geral.md).

## A jornada

| | Quem vai | Quem recebe e organiza |
| --- | --- | --- |
| **Antes** | Acha o evento pelo dia, vê os recursos, garante o lugar e conta, se quiser, do que precisa | Cria o evento começando pelo nome e vê o que falta para abrir |
| **No dia** | Vê como chegar, por onde entrar e o que acontece agora. O ingresso abre sem internet | Lê o ingresso sem internet e vê "Pode entrar" ou "Já entrou hoje" |
| **Depois** | Dá opinião e guarda o certificado | Vê quantas pessoas foram e o que acharam |

Os eventos, as pessoas e os números das imagens são inventados.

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
- **Acessibilidade provada:** contraste testado nos tokens, lint próprio e auditor automático em 53 telas e estados × 3 temas.
- **Testado como o usuário usa:** Detox no app nativo de release, com API e PostgreSQL de verdade, a cada PR.
- **Decisões escritas:** [59 ADRs](docs/adr/README.md), cada uma com o que se ganha e o que se paga.

Detalhes em [arquitetura](docs/arquitetura.md) e [acessibilidade](docs/acessibilidade.md).

## Caso de estudo: E2E nativo no Expo 58

**Contexto.** Na época, o app tinha 248 testes de componente, mas nenhum provava que o binário de release abre, faz login, inscreve e mostra o ingresso sem internet. Expo 58, React Native 0.88, nova arquitetura, sem `android/` no git (CNG).

**Problema.** O Detox oficialmente cobre até o RN 0.84, e o plugin da comunidade (`@config-plugins/detox`) parou no Expo 53: procura `proguard-android.txt`, enquanto o Expo 58 gera `proguard-android-optimize.txt`. No CI, três falhas em sequência:

1. O Gradle estourou memória no R8 e ainda compilava todos os módulos em debug para o teste.
2. O app abria e o Detox não conectava. O logcat mostrava `NoClassDefFoundError` em `kotlin.coroutines`: o R8 do release tinha removido o Kotlin que o APK de teste usa. Não era incompatibilidade do RN 0.88.
3. Um seletor por rótulo casava duas views no Android: o texto do rótulo e a descrição do campo.

**Decisão.** Um [config plugin próprio](apps/mobile/plugins/com-detox.js), ligado só com `E2E=1`, que injeta o runner, regras de keep do Kotlin e tráfego local sem TLS. O build da loja nunca leva nada disso. Tarefas Gradle só do `:app` e 6 GB de heap. Seletores por rótulo acessível mais o tipo da view, iguais aos testes de componente, porque o leitor de tela lê o mesmo rótulo. API e banco reais nos fluxos críticos ([ADR 0032](docs/adr/0032-e2e-nativo-com-detox.md)).

Depois, o CI passou a calcular a impressão digital do nativo (`@expo/fingerprint`). Se só o JavaScript mudou, ele reaproveita o APK em cache e troca apenas o bundle (`@expo/repack-app`), sem rodar o Gradle. A master sempre faz o build completo, como rede de segurança ([ADR 0034](docs/adr/0034-estrutura-do-ci-e-cache-do-nativo.md)).

**Resultado.** 3 de 3 jornadas verdes no emulador a cada PR. O job caiu de 14m49s para 3m51s quando o nativo não muda; o repack leva 28 s. Junto, a API ganhou limite de requisições por IP (429 com `Retry-After`, mais rígido no login), o passo que faltava para publicá-la ([ADR 0033](docs/adr/0033-limite-de-requisicoes-por-ip.md)). Hoje o limite é por pessoa, com teto por rede ([ADR 0059](docs/adr/0059-limite-por-pessoa-e-teto-por-rede.md)). No iOS, as mesmas jornadas rodam no simulador num runner macOS, sem conta Apple; a do ingresso offline fica só no Android, porque o simulador não desliga a rede.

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
| Auditoria de acessibilidade | **159 de 159** combinações de tela e tema sem violação |
| Recursos de acessibilidade | **8 de 8** implementados |
| Testes | **550** no app, **352** na API (131 deles com PostgreSQL de verdade), **3** jornadas Detox no app instalado |
| E2E no CI quando o PR só muda JavaScript | **4 min** (eram 15), reaproveitando o build nativo |

Como cada número foi medido, e o que ainda falta medir, em [impacto](docs/impacto.md).

## Documentação

| Para | Leia |
| --- | --- |
| Aprender tudo, da ideia à publicação | **[Curso Picote 101](docs/curso/README.md)** |
| Entender o problema e a proposta, sem código | [Visão geral](docs/visao-geral.md) · [Telas e fluxos](docs/telas.md) |
| Ver como as peças se encaixam | [Arquitetura](docs/arquitetura.md) · [API](docs/api.md) · [ADRs](docs/adr/README.md) |
| Saber o que o app garante em acessibilidade | [Acessibilidade](docs/acessibilidade.md) · [Revisão manual](docs/acessibilidade-revisao-manual.md) |
| Estudar, ensinar ou fazer um TCC | [Guia de estudo](docs/estudo.md) · [Referências](docs/referencias.md) |
| Rodar e testar à mão | [Teste manual](docs/teste-manual.md) |
| Ver o comportamento esperado | [`features/`](features) (Gherkin, pt-BR) |

## Estado

A versão 2.1.0 segue o quadro aprovado de ponta a ponta: montar o evento peça por peça, os movimentos do protótipo e a ajuda da equipe no dia ([ADR 0060](docs/adr/0060-montar-o-evento-peca-por-peca.md), [ADR 0061](docs/adr/0061-chamar-a-equipe-no-dia.md)). O servidor e o banco estão no ar. Só eventos de graça abrem: a cobrança ainda é simulada. Faltam a publicação nas lojas, a revisão manual com leitores de tela e, principalmente, **o teste com pessoas com deficiência** ([pendências](docs/impacto.md#pendências)).

## Como contribuir

Commits em [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/); o hook de push roda `npm run verify` e o CI repete. Decisão nova vira ADR. Tela nova entra na [auditoria de acessibilidade](apps/mobile/src/testes/acessibilidade.test.tsx).

## Licença

[MIT](LICENSE): use, estude, modifique e redistribua, mantendo o aviso de autoria. Em trabalho acadêmico, cite pelo [`CITATION.cff`](CITATION.cff).

Feito por Caio César Passos Viana Ponte ([CCP NexaTech](https://github.com/ccpnexatech)), em Fortaleza.
