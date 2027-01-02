# language: pt
Funcionalidade: Chamar a equipe no dia do evento
  Como alguém que está no evento e precisa de ajuda
  Quero chamar uma pessoa da equipe ou mandar uma mensagem
  Para não ter de procurar um balcão

  Contexto:
    Dado que tenho ingresso para um evento que acontece hoje

  Cenário: Chamar alguém até onde estou
    Dado que marquei que Libras me ajuda
    Quando abro a Ajuda e toco em "Chamar a equipe"
    E digo que estou na Sala 2
    Então a equipe vê o meu nome, o lugar e que uso Libras
    E a página diz "A equipe já sabe"

  Cenário: Saber quem vem
    Dado que chamei a equipe
    Quando a Bia, da portaria, toca em "Eu vou"
    Então a página diz "Bia vai até você"
    E ninguém mais da equipe pode pegar o mesmo chamado

  Cenário: Mandar mensagem
    Quando toco em "Mandar mensagem" e pergunto onde tem água
    Então a pergunta aparece em Chamados para quem está na portaria
    E a resposta chega na mesma conversa

  Cenário: Passar para outra pessoa
    Dado que aceitei um chamado e não posso mais ir
    Quando toco em "Passar para outra pessoa"
    Então o chamado volta para a fila

  Cenário: Fora dos dias do evento
    Dado que o evento é na semana que vem
    Quando abro a Ajuda
    Então vejo as respostas prontas e como escrever para a organização
    E não vejo "Chamar a equipe"

  Cenário: O que ajuda a pessoa não fica guardado
    Quando o chamado termina
    Então o que eu marquei que me ajuda some do servidor
    E a conversa é apagada 30 dias depois do evento
