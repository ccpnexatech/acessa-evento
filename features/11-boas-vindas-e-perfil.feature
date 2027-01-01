# language: pt
@mvp @boas-vindas
Funcionalidade: Boas-vindas para quem chega e Perfil
  Como pessoa que acabou de instalar o app
  Quero deixar o app do meu jeito e contar o que me interessa
  Para achar logo os eventos em que eu consigo chegar

  Cenário: Boas-vindas na primeira vez
    Dado que abri o app pela primeira vez
    Então vejo a marca com "Começar" e "Já tenho conta"
    E nenhuma permissão do aparelho é pedida

  Cenário: Guia de três páginas
    Dado que toquei em "Começar"
    Então vejo "Ache o evento pelo dia", "Monte a sua agenda" e "Entre com o celular", uma por vez
    E uma barra diz em que parte estou, também para o leitor de tela
    E "Pular" leva direto para "Entre para guardar seus ingressos"

  Cenário: Olhar sem entrar
    Dado que estou em "Entre para guardar seus ingressos"
    Quando toco em "Ver eventos sem entrar"
    Então vejo a lista de eventos

  Cenário: O que ajuda você
    Dado que acabei de criar a conta
    Quando marco "Libras" em "O que ajuda você a participar?"
    Então a escolha fica guardada só neste celular
    E posso mudar depois no Perfil, em "O que ajuda você"

  Cenário: Vibração desligada não vibra
    Dado que desliguei "Vibrar de leve ao tocar"
    Quando toco em qualquer botão
    Então o celular não vibra, e o aviso na tela continua aparecendo

  Cenário: Quatro abas
    Dado que entrei no app
    Então o rodapé tem "Hoje", "Eventos", "Ingressos" e "Perfil", só com os ícones
    E a aba aberta tem um círculo atrás, e o leitor de tela diz o nome e qual está selecionada
    E segurar um ícone mostra o nome escrito

  Cenário: Perfil reúne conta, ajuda e preferências
    Quando abro a aba "Perfil"
    Então vejo meu nome, os eventos a que já fui, "O que ajuda você", "Avisos", "Seus dados", "Criar um evento", "Letra e contraste", "Ajuda", "Termos e privacidade" e "Sair da conta"

  Cenário: Letra e contraste na hora
    Quando escolho "Muito grande" em "Letra e contraste"
    Então o exemplo e o app inteiro aumentam na hora, sem cortar texto
    E "Contraste alto" e "Menos movimento" valem para todas as telas
