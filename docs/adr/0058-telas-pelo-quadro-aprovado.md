# 0058: As telas seguem o quadro aprovado

- **Status:** aceito
- **Data:** 2027-01-01
- **Muda:** letra e ícones (ADR 0039), navegação (ADR 0049), agenda (ADR 0051), ingresso e portão (ADR 0052), boas-vindas (ADR 0043) e criação do evento (ADR 0056, item 10)

## Contexto

As telas do app tinham as regras certas, mas não o desenho aprovado: a comparação lado a lado, tela por tela, mostrou letra, ícones, espaços e caminhos diferentes. O quadro aprovado passa a ser a referência do que o app mostra.

## Decisão

1. **Letra Geist e ícones de traço.** Os ícones são caminhos SVG desenhados pelo kit (`react-native-svg`), sem fonte de ícones.
2. **Botões que flutuam e faixa que some.** Voltar e Fechar ficam num círculo no canto, a ação principal flutua no fim, e a navegação é uma pílula só com ícones. O nome de cada aba vai para o leitor de tela e aparece ao segurar.
3. **Eventos por dia.** A lista separa por dia e abre o resumo no próprio cartão. A busca tem página própria e filtra a lista já baixada, então funciona sem internet.
4. **Hoje em três momentos:** chegar lá, entrar e o que acontece agora. O app escolhe o momento pela hora e pela entrada da pessoa.
5. **Ingressos são uma lista de bilhetes.** Tocar vira o bilhete e mostra o código.
6. **Na primeira vez, um guia de três páginas que dá para pular.** Entrar é uma pergunta por página. O que ajuda a pessoa a participar vem depois do nome e fica só neste celular. O aceite dos termos continua desmarcado e separado.
7. **A portaria abre na câmera,** com a busca por cima. O resultado ocupa a tela inteira, e a cor nunca é o único sinal: há desenho, frase, vibração e anúncio.
8. **Criar evento é o nome e uma lista do que falta.** Cada linha abre uma pergunta.
9. **Letra e contraste no app.** A letra escolhida aumenta a do aparelho, e as peças não cortam texto.
10. **Hora, endereço, portão e como é cada recurso** entram no evento (migração 0021).

## O que o quadro tem e o servidor ainda não faz

Estas partes ficam fora do app, em vez de aparecer sem funcionar: entrar com Apple ou Google, chamar a equipe e responder chamados, aviso no celular (push) e horário de silêncio, cobrança de verdade, cartão guardado e recebimento, mais de um ingresso por compra, cupom, lotes, perguntas na inscrição, avisar só uma parte do público, ler em voz alta e foto de perfil (no lugar, a inicial do nome).

## Consequências

- `react-native-svg` é código nativo: esta versão precisa de um build novo, não basta a atualização pelo ar.
- A migração 0021 só acrescenta colunas. A versão anterior do app continua funcionando.
- Rostos e cenas da entrada são desenhos inventados, exportados do quadro para `packages/ui/entrada`.
- Mudar uma tela começa no quadro. Depois, a comparação lado a lado confere o app.
