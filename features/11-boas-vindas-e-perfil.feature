# language: pt
@mvp @boas-vindas
Funcionalidade: Boas-vindas para quem chega e Perfil
  Como pessoa que acabou de instalar o app
  Quero deixar o app do meu jeito e contar o que me interessa
  Para achar logo os eventos em que eu consigo chegar

  Cenário: Boas-vindas na primeira vez
    Dado que abri o app pela primeira vez
    Então vejo a abertura com "Começar", "Entrar ou criar conta" e "Ver eventos sem entrar"
    E nenhuma permissão do aparelho é pedida

  Cenário: Deixar o app do meu jeito em 4 passos
    Dado que toquei em "Começar"
    Quando escolho "Sempre ligado" em "Alto contraste" e vejo o exemplo mudar na hora
    E desligo "Vibrar de leve ao tocar"
    E escolho "Com Libras" e "Shows" no que me interessa
    E leio o que o app pede e por quê
    Então vejo "Tudo pronto" com o resumo das minhas escolhas
    E as escolhas ficam guardadas neste celular

  Cenário: Pular as boas-vindas
    Quando toco em "Pular as boas-vindas" em qualquer passo
    Então vou para "Tudo pronto"
    E posso rever tudo depois, no Perfil

  Cenário: Vibração desligada não vibra
    Dado que desliguei "Vibrar de leve ao tocar"
    Quando toco em qualquer botão
    Então o celular não vibra, e o aviso na tela continua aparecendo

  Cenário: Quatro abas
    Dado que entrei no app
    Então o rodapé tem "Agenda", "Explorar", "Ingresso" e "Perfil"
    E a aba aberta é uma pílula escura com o ícone e o nome escrito
    E as outras mostram só o ícone, com o nome para o leitor de tela
    E o "Ingresso" é um círculo na cor de destaque, a ação principal do app

  Cenário: Perfil reúne conta, ajuda e preferências
    Quando abro a aba "Perfil"
    Então vejo meu nome e e-mail, "Montar meu evento", o assistente, as preferências, meus dados e "Sair"
    E "Rever as boas-vindas" abre de novo contraste, vibração e interesses
