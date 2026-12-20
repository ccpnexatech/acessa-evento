# Acessa UI (`@acessa-evento/ui`)

O kit de interface do Acessa Evento: a única fonte de cor, tipo, ícone e componente do app ([ADR 0039](../../docs/adr/0039-kit-de-interface-em-pacote-proprio-com-cartela-gerada.md)). O canvas de referência é o "Acessa UI: kit de interface".

## Uso

```tsx
import { ProvedorKit, Tela, Botao, Texto } from '@acessa-evento/ui';

<ProvedorKit chave="petroleo" fontes={fontesCarregadas} adaptadores={{ vibrar }} cofre={cofre}>
  <Tela titulo="Agenda" voltar={voltar}>
    <Texto variante="corpoGrande" tom="suave">Seu ingresso funciona sem internet.</Texto>
    <Botao rotulo="Mostrar QR" icone="leitor" onPress={mostrar} />
  </Tela>
</ProvedorKit>
```

As telas leem `useTema()` (`cartela`, `modo`, `fontes`, `vibrar`, `vibracaoLigada`) e nunca escrevem cor, tamanho ou fonte soltos. O lint do app recusa essas três coisas e também as primitivas cruas do React Native.

## Tailwind (NativeWind)

O preset `@acessa-evento/ui/tailwind` leva o kit para as classes ([ADR 0049](../../docs/adr/0049-tailwind-com-nativewind-e-rodape-flutuante.md)). O app o carrega em `tailwind.config.js`.

| Classe | De onde vem |
| --- | --- |
| `bg-<papel>`, `text-<papel>`, `border-<papel>` | os papéis da cartela, por variável CSS (`--cor-superficie`...). O `ProvedorKit` preenche as variáveis com o tema em uso. |
| `font-regular` a `font-extranegrito` | Plus Jakarta Sans, nos pesos do design |
| `rounded-bloco` (24), `rounded-cartao` (28), `rounded-pilula` | os raios do design |
| `shadow-suave`, `shadow-cartao`, `shadow-flutuante` | as sombras longas e fracas do design |

Tamanho de texto continua pelas variantes do `<Texto>`, não por classe.

**Sombra não entra nem sai por condição** ([ADR 0051](../../docs/adr/0051-agenda-do-design-e-pecas-em-arquivos-proprios.md)): no NativeWind 4, uma sombra que aparece num novo render trava a tela. Peça com estado mantém a sombra nos dois estados e troca só a cor.

## Cor: uma chave gera tudo

`gerarCartela(nome, modo)` recebe um dos 8 nomes da paleta fechada (`chaves`) e devolve 30 papéis: fundo, superfícies, texto, marca, destaque, status e 5 tintas. Faz isso nos modos claro, escuro e alto contraste. Um nome fora da lista cai no padrão (`petroleo`).

- Para ver se uma cartela passa: `validarCartela(c)` devolve os pares que falham. A lista vazia significa aprovada.
- Para ver se duas cores se confundem: `distancia(a, b)` dá o ΔE em OKLab.
- Para trocar uma regra de cor: mude `src/cor/gerar.ts`, rode `npm test -w packages/ui` e depois `npm run sincronizar -w packages/ui`, que reescreve os tokens.

## Peças

Uma peça por arquivo, agrupada pelo papel ([ADR 0041](../../docs/adr/0041-responsabilidade-por-arquivo-e-fronteiras-no-app.md)). O app importa sempre de `@acessa-evento/ui`, nunca de dentro de `src/` (o lint recusa).

| Pasta | Peças |
| --- | --- |
| `componentes/base/` | `Texto`, `Titulo`, `Paragrafo`, `Icone`, `Tocavel` (encolhe ao apertar; o resto é feito delas) |
| `componentes/acoes/` | `Botao`, `Chip` |
| `componentes/formulario/` | `CampoTexto`, `CampoBusca`, `CaixaMarcar`, `OpcaoRadio`, `MensagemErro` |
| `componentes/estrutura/` | `Tela` (com `aoAtualizar` para puxar e atualizar), `Secao`, `Cartao`, `Linha`, `Divisor`, `Duas` (lista e detalhe lado a lado em janela larga), `NavegacaoFlutuante` e `BotaoDaNavegacao` (o rodapé do design), `AbasEmPilula`, `EntradaNaLista` (itens que entram um a um) |
| `componentes/feedback/` | `Aviso`, `Selo`, `Carregando`, `Esqueleto`, `EstadoTela`, `ConfirmacaoDestrutiva` |
| `componentes/pessoas/` | `Avatar`, `Foto` |

**Peça nova:** crie `componentes/<papel>/<Nome>.tsx`, exporte em `src/index.ts`, cubra em `kit.test.tsx` e use só `useTema()`, tokens e outras peças do kit. Se a peça só faz sentido numa feature do app, ela fica em `features/<x>/componentes.tsx`; sobe para o kit quando a segunda feature precisar.

## Testes

- `node --test src/cor/*.test.ts`: contraste de todas as chaves em todos os modos, distância entre chaves e paleta fechada.
- `jest`: comportamento das peças.
- `sincronizar-tokens.ts --conferir`: os tokens batem com o gerador.

## Extrair para repositório próprio

O kit não importa nada do app. Ao extrair, publique o pacote, mova `@acessa-evento/tokens` junto (ou incorpore os passos de espaço e raio) e mantenha como dependências par: `react`, `react-native`, `react-native-safe-area-context` e `@expo/vector-icons`.
