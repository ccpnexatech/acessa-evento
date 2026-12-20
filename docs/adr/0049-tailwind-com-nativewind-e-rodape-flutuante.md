# 0049. Tailwind com NativeWind, rodapé flutuante e toque que encolhe

- Status: Aceita
- Data: 2026-12-20
- Substitui: o trilho lateral da [ADR 0046](0046-trilho-lateral-e-capa-no-montar-meu-evento.md) (a capa em "Montar meu evento" continua valendo)
- Complementa: [ADR 0039](0039-kit-de-interface-em-pacote-proprio-com-cartela-gerada.md) (o kit é a única fonte de cor e tipo) e [ADR 0043](0043-quatro-abas-com-explorar-e-perfil.md) (as quatro abas)

## Contexto

O estilo do app era escrito em objetos `style` e em `StyleSheet.create` espalhados pelas telas. Ninguém via a tela lendo o código, os mesmos valores se repetiam com nomes diferentes e cada tela ficou com uma cara. A barra de abas era a barra padrão do React Navigation, colada no fim da tela, diferente do rodapé do design (a pílula flutuante do board "Estrutura"). E nada respondia ao toque além da ondulação do Android.

## Decisão

- **Estilo com Tailwind, pelo NativeWind 4.** A versão 4 é a estável; a 5 ainda é candidata. O app compila as classes no Metro (`metro.config.js`, `babel.config.js`, `global.css`, `tailwind.config.js`).
- **O kit continua sendo a fonte.** O preset `@acessa-evento/ui/tailwind` define as cores pelos papéis da cartela (`bg-superficie`, `text-texto-suave`, `bg-destaque`...), as fontes do design (`font-negrito`), os raios (`rounded-bloco` 24, `rounded-cartao` 28, `rounded-pilula`) e as sombras (`shadow-suave`, `shadow-cartao`, `shadow-flutuante`). As cores são variáveis CSS (`--cor-<papel>`) que o `ProvedorKit` preenche com a cartela do tema em uso. Claro, escuro e alto contraste trocam sem mudar classe nenhuma.
- **Nada de hex nem de tamanho de fonte nas classes.** Cor só pelos papéis do preset; tipo continua pelas variantes do `<Texto>`.
- **Rodapé flutuante.** `NavegacaoFlutuante` e `BotaoDaNavegacao` no kit: pílula clara de 68 pt, com no máximo 420 pt de largura, acima da barra de gestos. A aba aberta é uma pílula escura com ícone e nome; as outras mostram o ícone, com o nome para o leitor de tela (papel `tab` e estado `selected`). O Ingresso é o círculo na cor de destaque. A troca de aba anima com a mola firme do design (rigidez 300, amortecimento 24). O app liga as rotas ao rodapé em `shared/navegacao`.
- **O trilho lateral sai.** No dobrável aberto e no tablet, o rodapé fica embaixo e centralizado, como no celular. Um só desenho de navegação é mais fácil de aprender e de manter.
- **Toque que encolhe.** O `Tocavel` encolhe para 97% com a mesma mola enquanto o dedo está em cima, com Reanimated 4. Com "reduzir movimento" ligado, não encolhe.

## Consequências

**Ganhamos**
- A tela se lê no próprio JSX, com os nomes do design. Uma mudança de raio ou sombra se faz num lugar só.
- O rodapé e o toque passam a ter a cara de aplicativo do design.

**Pagamos**
- Duas dependências nativas a mais (Reanimated e Worklets) e um passo de compilação no Metro.
- As telas antigas ainda usam `style`. Elas passam para classes aos poucos, tela por tela, junto com o redesenho de cada uma.
- As abas inativas deixam de mostrar o nome escrito. O nome continua no leitor de tela, e o ícone de cada uma é único e de traço fino.
