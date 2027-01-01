# language: pt
@mvp @a11y
Funcionalidade: Acessibilidade em todas as telas
  Como pessoa com deficiência visual, motora, auditiva ou cognitiva
  Quero usar o app inteiro do meu jeito
  Para participar do evento com autonomia

  Esquema do Cenário: Toda tela passa nos testes automáticos nos 3 temas
    Dado a tela "<tela>" no tema "<tema>"
    Então não há violações WCAG 2.2 AA nos testes automáticos
    E todo texto tem contraste de pelo menos 4,5:1
    E todo controle tem nome acessível e alvo de toque de pelo menos 48 pontos

    Exemplos:
      | tela                | tema           |
      | Agenda              | claro          |
      | Agenda              | escuro         |
      | Agenda              | alto-contraste |
      | Ingresso            | alto-contraste |
      | Pagamento           | escuro         |
      | Leitor de QR        | claro          |
      | Assistente do evento| alto-contraste |

  Cenário: Fonte em 200%
    Dado que a fonte do sistema está em 200%
    Quando abro a Agenda e o detalhe de uma palestra
    Então nenhum título é cortado com reticências
    E nada fica escondido atrás da barra inferior

  Cenário: Alto contraste escolhido pelo participante
    Quando ligo "Contraste alto" em "Letra e contraste"
    Então o app inteiro fica preto sobre branco com bordas em tudo
    E a escolha vale por cima das cores do evento

  Cenário: Reduzir movimento
    Dado que "reduzir movimento" está ligado no sistema
    Quando favorito uma sessão ou faço check-in
    Então nenhuma animação é exibida
    E a confirmação continua em texto e vibração

  Cenário: Cor nunca é o único sinal
    Então todo estado (erro, sucesso, offline, agora, esgotado) tem ícone e texto

  Cenário: Botão principal com o teclado aberto
    Dado que toquei num campo e o teclado subiu
    Quando olho para a tela sem rolar
    Então o botão principal continua à vista, acima do teclado
    E marcar uma caixa fecha o teclado

  Cenário: Navegação por teclado e switch
    Dado que uso teclado externo ou switch
    Então consigo chegar a todos os controles na ordem visual
    E vejo o anel de foco de 3 pontos em cada um

  Cenário: Celular dobrável aberto e fechado
    Dado que uso um celular dobrável, como o iPhone Duo ou o Galaxy Z Fold
    Quando abro o aparelho com um evento na tela
    Então o app ocupa a tela toda, sem faixas vazias dos lados
    E o texto fica numa coluna de no máximo 560 pontos de largura
    E nada fica escondido atrás da barra da câmera, de qualquer lado
    E o evento continua aberto quando fecho o aparelho de novo

  Cenário: Girar o celular
    Quando giro o celular ou o dobrável aberto
    Então o app gira junto e nenhum conteúdo é cortado

  Cenário: Rodapé flutuante em qualquer aparelho
    Dado que uso um celular, um dobrável aberto ou um tablet
    Então as abas ficam numa pílula flutuante embaixo, com no máximo 420 pontos de largura
    E a pílula fica acima da barra de gestos do sistema
    E o leitor de tela diz o nome de cada aba e qual está selecionada

  Cenário: Toque que responde
    Quando aperto um botão, um cartão ou uma aba
    Então ele encolhe de leve enquanto o dedo está em cima
    E com "reduzir movimento" ligado ele não encolhe
