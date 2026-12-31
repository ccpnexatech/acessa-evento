# language: pt
Funcionalidade: Conduzir o evento
  Como pessoa que organiza
  Quero abrir as inscrições, saber quem vai e avisar quando algo muda
  Para cuidar do evento pelo celular

  Cenário: Primeiro evento
    Dado que nunca publiquei um evento
    Quando toco em "Abrir inscrições"
    Então o evento vai para conferência e o app diz isso
    E, depois de conferido, ele aparece na vitrine

  Cenário: Do segundo em diante
    Dado que já tive um evento conferido
    Quando toco em "Abrir inscrições"
    Então o evento aparece na vitrine na hora

  Cenário: Falta dizer quantas vagas tem
    Quando tento abrir um evento sem vagas
    Então o app diz o que falta

  Cenário: Quem vai
    Quando abro "Quem vai"
    Então vejo o nome e o ingresso de cada pessoa, e quem já entrou
    E posso mandar o ingresso de novo ou devolver

  Cenário: Cancelar
    Dado que o evento tem pessoas com ingresso
    Quando cancelo dizendo o motivo e confirmo
    Então o evento sai da vitrine
    E todas recebem o aviso

  Cenário: Poucas pessoas não viram número
    Dado que menos de cinco pessoas pediram um recurso de acessibilidade
    Quando abro os números
    Então vejo o recurso sem a quantidade
