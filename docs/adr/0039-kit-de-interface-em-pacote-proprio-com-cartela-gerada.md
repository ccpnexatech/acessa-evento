# 0039. Kit de interface em pacote próprio, com a cartela gerada por uma chave fechada

- Status: Aceita
- Data: 2026-12-20
- Substitui em parte: [0011](0011-design-system-com-tema-de-5-chaves-e-3-temas-fixos-de-a.md) (a parte das cores)

## Contexto

O relatório de testes de 20/12 e a revisão de design mostraram três problemas de interface que vinham da mesma raiz:

- **O app parecia uma página web.** O "Voltar" mudava de lugar a cada tela, as abas eram só texto, não havia barra do topo, os estados de carregando, vazio e erro eram montados à mão em cada tela.
- **Cor, tamanho e fonte soltos nas telas.** 62 `fontSize`/`fontWeight` espalhados, títulos de 28 pt contra 24 nos tokens, e as fontes dos tokens nunca carregadas (achado D4).
- **Defeitos repetidos em várias telas**: botão anunciado como "busy" depois de um erro (AC1), botão encostado na barra de gestos (D3), ícones do sistema sumindo no tema claro (D2), alto contraste sem borda nos controles (AC3).

O tema do evento também precisava mudar. O ADR 0011 previa 5 chaves livres e um gerador que nunca foi escrito. O organizador deve escolher uma chave de uma paleta fechada, sem acrescentar cor, e todo o resto deve sair dela com contraste garantido.

## Decisão

**1. Um pacote só para a interface: `@acessa-evento/ui` (packages/ui).** É a única fonte de cor, tipo, ícone e componente do app. Não conhece Expo nem a API: o que depende do aparelho entra por adaptadores (`vibrar`, onde guardar a preferência de contraste, se as fontes carregaram). Fica no monorepo por enquanto e foi escrito para sair para um repositório próprio sem mudar o app.

**2. A cartela é gerada por uma chave da paleta fechada.** São 8 nomes: petróleo, azul, verde, vinho, laranja, roxo, grafite e terracota. Um nome desconhecido, um hex digitado, vazio ou `__proto__` caem na chave padrão. O gerador trabalha em OKLCH, que é perceptual, e deriva 30 papéis em 3 modos:

- **Destaque:** matiz da chave menos o ângulo de ouro (137,508°). Se cair a menos de 35° do verde de sucesso ou do vermelho de erro, é empurrado para fora, para nunca ser lido como "deu certo" ou "deu errado".
- **5 tintas** em passos do ângulo de ouro, para categorias e avatares.
- **Status** (sucesso, aviso, erro, ao vivo): matiz fixo, puxado 8% para a chave para conversar com ela, salvo quando a distância passa de 150°.
- **Contraste:** quando um par não passa, o gerador anda só na luminosidade até passar. Nunca inventa outra cor.

**3. A regra é verificada em teste.** O validador confere cada par de texto e fundo que o kit desenha: 4,5:1 no claro e no escuro, 7:1 no alto contraste, 3:1 para bordas. Hoje passam 8 chaves × 3 modos, 0 falhas. O teste também exige que as marcas não se confundam entre si (ΔE ≥ 0,05; 0,02 no alto contraste, onde toda marca fica quase preta) e que o destaque não se confunda com erro e sucesso. Ele pegou três problemas reais, corrigidos nas chaves:

| Chave | Antes | Agora | Motivo |
|---|---|---|---|
| laranja | `#a84300` | `#a45803` | colada na terracota (ΔE 0,036) |
| terracota | `#9c3d22` | `#973023` | idem |
| vinho | `#8a1c3c` | `#891847` | colado na terracota no tema escuro |

**4. Os tokens passam a ser gerados pelo kit.** `tokens.json` (chave padrão) e `paleta.ts` (marca de cada chave) são escritos por `packages/ui/scripts/sincronizar-tokens.ts`. O teste do kit falha se eles divergirem. Quem ainda lê `cores.primary600` recebe exatamente a cor gerada.

**5. Tipo: Plus Jakarta Sans**, com contraste de peso (títulos de 700 a 800, corpo de 400). São 9 variantes (`display` a `legenda`), carregadas por `@expo-google-fonts/plus-jakarta-sans`. Enquanto a fonte carrega, o texto usa a fonte do sistema com o mesmo peso, sem bloquear a tela.

**6. Ícones: conjunto fechado de traço fino** (Material Community, versão contorno, por `@expo/vector-icons`), com nomes semânticos (`agenda`, `ingresso`, `libras`). Um ícone nunca fala sozinho: o rótulo fica escrito ao lado, e o ícone sai do leitor de tela.

**7. Rosto: avatar gerado para todos.** As iniciais e uma tinta calculada pelo nome são sempre iguais para a mesma pessoa. Foto real só com `fotoAprovada` (papel público, consentimento e aprovação da organização) e com o selo de verificado. Participante nunca vê a foto de outro participante. Foto é curada e nunca recebe texto por cima.

**8. O lint garante o uso do kit.** Em `apps/mobile/src`, fora dos testes, ficam proibidos:

- importar `Text`, `TextInput`, `Pressable`, `Touchable*`, `ActivityIndicator`, `Modal`, `StatusBar`, `Image` e `ImageBackground` do React Native (a gravura xilo é a exceção);
- escrever hex literal;
- escrever `fontSize`, `fontWeight`, `fontFamily` e `lineHeight`.

## Peças do kit

| Peça | O que garante |
|---|---|
| `Tela` | Barra do topo fixa com Voltar (seta e texto) no canto superior esquerdo, título que rola, rodapé ancorado com a margem da barra de gestos e ícones da barra de status pelo tema do app. |
| `Botao` | 48/56 pt; nome dito igual ao escrito; "ocupado" só enquanto carrega; texto centralizado; borda de 2 pt no alto contraste; variante `perigo`. |
| `Texto`, `Titulo` | Variante e tom da cartela; o título já é cabeçalho. |
| `CampoTexto`, `CampoBusca`, `CaixaMarcar`, `OpcaoRadio`, `MensagemErro` | Rótulo visível; erro em texto, com ícone, anunciado. A caixa aceita conteúdo fora da área de toque (links dos termos). |
| `Cartao`, `Selo`, `Aviso`, `Linha`, `Secao`, `Divisor` | Blocos com borda no alto contraste; selo sempre com texto. |
| `Carregando`, `EstadoTela` | Nenhum giro mudo. Os estados vazio, erro, sem internet, sem permissão e sucesso dizem a saída. |
| `Avatar`, `Foto` | A regra de rosto acima. |
| `ConfirmacaoDestrutiva` | Folha inferior, Cancelar primeiro, e diz o que se perde. |
| `Icone`, `Tocavel` | Conjunto fechado; anel de foco de 3 pt, ondulação nativa e vibração opcional. |

## Alternativas consideradas

- **Material Color Utilities (HCT).** Gera paletas tonais boas, mas é mais uma dependência, e a regra de contraste continuaria precisando de um validador nosso. OKLCH com ajuste de luminosidade resolve em cerca de 100 linhas, sem dependência.
- **Método áureo em HSB, proposto junto com o relatório.** Testado: o destaque dava 1,4:1 sobre branco e a variante clara 2,3:1. Ficou só a ideia do ângulo de ouro para o matiz.
- **Biblioteca de componentes pronta (React Native Paper, Tamagui).** Traria o visual de outra marca e regras de acessibilidade que não controlamos (alvo, nome, alto contraste próprio). O kit é pequeno e cobre o que o app usa.
- **Manter os componentes em `apps/mobile/src/shared/ui`.** Funciona hoje, mas não impede a tela de importar `Text` e escrever cor solta, e não pode ser reaproveitado por outro app da marca.

## Consequências

**Ganhamos**

- Uma correção na peça vale para o app inteiro. AC1, AC3, D2, D3, D4, D5, D6 e U5 foram corrigidos assim, numa mudança só.
- Trocar a marca do evento é trocar um nome, sem risco de texto ilegível.
- O lint impede a volta das cores e dos tamanhos soltos.

**Custa**

- Três chaves mudaram de tom (tabela acima). Eventos que usavam laranja, terracota ou vinho verão a cor um pouco diferente.
- O kit depende de `@expo/vector-icons` e `react-native-safe-area-context` como dependência par. Ao extrair o kit, isso entra no `package.json` dele.
- As telas ainda usam os nomes antigos de cor (`cores.ink900`) em muitos lugares. Funcionam pela ponte de compatibilidade e devem migrar para os papéis da cartela aos poucos.
