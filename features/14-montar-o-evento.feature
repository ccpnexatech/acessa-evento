# language: pt
Funcionalidade: Montar o evento
  Como pessoa que organiza
  Quero criar o evento só com o nome e completar aos poucos
  Para não travar numa tela cheia de perguntas

  Cenário: Criar só com o nome e o tipo
    Dado que escrevi "Mostra Arte do Barro" e escolhi "Feira ou exposição"
    Quando toco em "Criar"
    Então o evento existe e só eu vejo
    E o painel mostra o que falta para abrir

  Cenário: Falta algo para abrir
    Dado um evento sem lugar
    Quando toco em "Abrir inscrições"
    Então o app diz "Falta: lugar."
    E o evento continua só meu

  Cenário: Colocar uma peça
    Dado um congresso sem programação
    Quando toco em "Colocar Programação"
    Então ela aparece em "No seu evento" com "Falta preencher"

  Cenário: Ver como funciona antes de preencher
    Dado que nunca coloquei um cupom
    Quando toco em "Veja como funciona"
    Então vejo cada campo virar o que o público vê
    E "Fazer o meu" abre o cupom em branco

  Cenário: Duas atividades na mesma sala
    Dado que o Auditório tem uma oficina às 13h
    Quando coloco outra atividade no Auditório às 12h30 com uma hora
    Então o app diz que a sala já está ocupada
    E oferece empurrar a seguinte

  Cenário: Colar a programação
    Dado um texto com "9h Abertura, Auditório"
    Quando toco em "Ler o texto"
    Então o app mostra o que achou para eu conferir
    E só coloca depois que eu confirmo

  Cenário: Mudar a hora com gente inscrita
    Dado um evento aberto com 312 ingressos
    Quando mudo o começo de 9h para 10h
    Então vejo como era e como fica
    E quem tem ingresso recebe um aviso quando confirmo

  Cenário: Voltar atrás quando não deu para guardar
    Dado que a internet caiu
    Quando ligo um ajuste
    Então ele volta como estava e o app diz por quê
