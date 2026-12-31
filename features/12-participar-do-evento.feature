# language: pt
Funcionalidade: Participar do evento
  Como pessoa que vai a eventos
  Quero guardar, esperar vaga, desistir e saber o que mudou
  Para participar sem surpresa

  Cenário: Guardar um evento
    Dado que estou na página de um evento
    Quando toco em "Salvar"
    Então o evento aparece em "Salvos"

  Cenário: Não posso ir
    Dado que tenho um ingresso de graça para um evento que ainda não acabou
    Quando toco em "Não posso ir" e confirmo
    Então o meu ingresso deixa de valer
    E a vaga vai para a primeira pessoa da lista de espera

  Cenário: Lotou e abriu uma vaga
    Dado que o evento lotou e entrei na lista de espera
    Quando alguém desiste e é a minha vez
    Então recebo um e-mail e a vaga fica guardada para mim por um dia

  Cenário: Não respondi a tempo
    Dado que abriu uma vaga para mim há mais de um dia
    Quando a próxima pessoa da lista abre o evento
    Então a vaga é dela

  Cenário: Mudou de dia
    Dado que tenho ingresso para um evento
    Quando a organização muda o dia
    Então o app avisa o novo dia
    E o meu ingresso continua valendo

  Cenário: Contar que algo está errado
    Quando denuncio um evento com um motivo da lista
    Então a organização do evento não fica sabendo quem denunciou

  Cenário: Depois do evento
    Dado que entrei no evento e ele já acabou
    Então posso dar a minha opinião
    E posso abrir o certificado, se o evento oferece

  Cenário: O evento já passou
    Dado que um evento acabou ontem e a organização esqueceu as inscrições abertas
    Quando abro a página dele
    Então leio que as inscrições estão fechadas
    E o servidor também recusa a inscrição

  Cenário: Tenho vários ingressos
    Dado que tenho ingressos de eventos que já foram e de eventos que vêm aí
    Quando abro os meus ingressos
    Então vejo primeiro o do próximo evento
    E "Ver meu ingresso", na página de um evento, abre o ingresso daquele evento
