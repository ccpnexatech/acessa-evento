# 6. Casos de uso

## Seis situações para testar

**Exemplos inventados.** Cada um vira um teste que você faz no celular ou no computador. Para entrar com contas de exemplo, siga o [teste manual](../teste-manual.md).

### Ana quer uma oficina com audiodescrição

1. Ligue o leitor de tela e abra **Eventos**.
2. Percorra a lista. Cada ingresso deve ser lido como uma frase só.
3. Abra um evento e ache os recursos sem olhar para a tela.

**Passa se** ela sabe, antes de se inscrever, se há audiodescrição.

### Edu chega e a internet caiu

1. Abra o ingresso uma vez com internet. Depois, ligue o modo avião.
2. Feche o app, abra de novo e vá a **Ingressos**.

**Passa se** o código aparece inteiro.

### Fátima confere o mesmo ingresso duas vezes

1. Na portaria, escolha o ponto e leia o código.
2. Leia de novo.

**Passa se** a primeira leitura diz "Pode entrar" e a segunda diz "Já entrou hoje", com hora e lugar. Repita no modo avião.

### Gil cria o primeiro evento

1. Perfil → criar evento. Escreva só o nome.
2. Preencha o que a lista **Falta para abrir** pede.
3. Abra as inscrições.

**Passa se** ele entende que o primeiro evento será conferido antes de aparecer para o público.

### Um evento lotado abre vaga

1. Encha um evento com uma vaga só. Com outra conta, entre na lista de espera.
2. Com a primeira conta, toque em **Não posso ir**.

**Passa se** a vaga vai para a segunda pessoa, que tem um dia para aceitar.

### O evento muda de dia

1. Quem organiza adia o evento e diz o motivo.
2. Quem tinha ingresso abre o app.

**Passa se** a pessoa vê a data nova sem procurar e não precisa refazer a inscrição.

## Cinco problemas que aconteceram de verdade

Estes são do desenvolvimento do próprio Picote. Nenhum envolveu evento ou público real.

### O app novo abria na Ajuda

- **Como apareceu:** o teste no Android instalava o app do zero e não achava o botão **Começar**.
- **Causa:** sem conta, o navegador de telas escolhia a primeira que estava liberada, e era a Ajuda. No computador isso não acontecia, porque o endereço já dizia qual tela abrir.
- **Correção:** cada grupo protegido agora diz para onde mandar quem não pode entrar.
- **Lição:** teste a instalação nova, num aparelho, e não só a tela pronta.

### Uma pessoa bloqueava a outra

- **Como apareceu:** cinco aparelhos usaram o app por 30 minutos na mesma rede. Alguns passaram a receber "muitas tentativas".
- **Causa:** o limite contava por rede. No Wi-Fi de um evento, todo mundo parece uma pessoa só.
- **Correção:** cada pessoa tem o próprio limite, com um teto alto por rede ([ADR 0059](../adr/0059-limite-por-pessoa-e-teto-por-rede.md)).
- **Lição:** uma proteção pode derrubar justamente o dia mais importante. Teste com muita gente no mesmo lugar.

### O desenho aprovado e o app não eram iguais

- **Como apareceu:** ao pôr as duas imagens lado a lado, letra, ícones e caminhos eram diferentes. Os testes estavam todos verdes.
- **Causa:** os testes conferiam comportamento, não aparência.
- **Correção:** as telas foram refeitas pelo quadro, com comparação lado a lado ([ADR 0058](../adr/0058-telas-pelo-quadro-aprovado.md)).
- **Lição:** "funciona" e "é o que foi aprovado" são duas conferências.

### Cada publicação criava organizações repetidas

- **Como apareceu:** uma contagem no banco mostrou dezenas de organizações iguais, sem evento.
- **Causa:** os dados iniciais rodam a cada publicação. O banco criava a organização antes de perceber que o evento já existia.
- **Correção:** se o evento existe, vale a organização dele. Um teste roda os dados iniciais duas vezes e conta as sobras.
- **Lição:** "pode rodar de novo" só é verdade quando alguém roda de novo e conta.

### O teclado escondia o botão no iPhone

- **Como apareceu:** o teste no iPhone escreveu o e-mail e não achou o botão **Receber código**. No Android, o mesmo teste passava.
- **Causa:** no Android a tela encolhe quando o teclado sobe. No iPhone o teclado cobre, e o botão ficava atrás dele.
- **Correção:** a peça comum a todas as telas mantém o botão acima do teclado.
- **Lição:** passar num aparelho não prova o outro.

## Exercício

Escolha um dos cinco problemas e escreva a frase que um teste deveria conferir, no formato **Dado, Quando, Então**.

<details>
<summary>Exemplo</summary>

**Dado** que o app acabou de ser instalado, **quando** a pessoa abre o app, **então** ela vê a abertura com o botão "Começar".

</details>

[Anterior](05-telas.md) · [Próxima: como nasce uma ideia](07-elaborar-ideias.md)
