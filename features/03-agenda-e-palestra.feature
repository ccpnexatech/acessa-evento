# language: pt
@mvp @agenda
Funcionalidade: Agenda como tela inicial e detalhe da palestra
  Como participante inscrito
  Quero ver o que está acontecendo agora e o que vem a seguir
  Para decidir rápido aonde ir, inclusive com os recursos de que preciso

  Contexto:
    Dado que estou logado com um ingresso do "COCAL 2026"

  Cenário: Valor em 3 segundos
    Quando abro o app
    Então a primeira tela é a "Agenda"
    E vejo meu ingresso no topo com o botão "Mostrar QR"
    E vejo a seção "Agora" com a sessão em andamento

  Cenário: Agenda com a cara do design
    Quando abro a "Agenda"
    Então "Seu ingresso" é um cartão escuro com "Mostrar QR" na cor de destaque
    E os dias são pílulas, com o dia escolhido cheio na cor da marca
    E cada bloco ("Agora", "A seguir") é um cartão com as sessões separadas por linha fina
    E cada sessão mostra o horário num bloco colorido à esquerda e a estrela à direita
    E enquanto a agenda carrega vejo o desenho dela, e o leitor de tela ouve "Carregando a agenda"

  Cenário: Trocar de dia
    Quando toco em "Qui 2 jul"
    Então vejo as sessões de quinta-feira
    E o leitor de tela anuncia "Qui 2 jul, aba selecionada"

  Esquema do Cenário: Filtrar por recurso de acessibilidade
    Quando ligo o filtro "<recurso>"
    Então só vejo sessões com o selo "<recurso>"

    Exemplos:
      | recurso        |
      | Libras         |
      | Legenda        |
      | Audiodescrição |

  Cenário: Busca sem resultado
    Quando busco "xyzabc"
    Então vejo "Nenhuma sessão encontrada" com a opção de limpar a busca

  Cenário: Favoritar uma sessão
    Quando toco em "Favoritar" numa sessão
    Então a estrela fica preenchida
    E o leitor de tela anuncia "Favoritar, selecionado"
    E sinto uma vibração leve
    E recebo um aviso 15 minutos antes da sessão

  Cenário: Favoritar sem internet
    Dado que estou sem internet
    Quando favorito uma sessão
    Então a estrela fica preenchida na hora
    E o favorito é enviado quando a internet voltar

  Cenário: Ver o detalhe da palestra
    Quando abro uma sessão
    Então vejo quando, onde, palestrantes, recursos de acessibilidade e o resumo
    E vejo como chegar à sala por um caminho sem degraus

  Cenário: Sessão com a cara do design
    Quando abro uma sessão que está acontecendo
    Então vejo o selo "Ao vivo" junto dos recursos de acessibilidade
    E vejo quem fala com o rosto e o cargo
    E vejo três números lado a lado: quando começa, quanto dura e onde é
    E a sala e a acessibilidade ficam num cartão, cada uma com o seu ícone

  Cenário: Agenda mudou enquanto eu estava offline
    Dado que a organização mudou a sala de uma sessão favorita
    Quando a internet volta
    Então vejo "Atualizando a agenda."
    E recebo um aviso com a sala nova

  Cenário: Agenda e palestra lado a lado no dobrável aberto
    Dado que uso um celular dobrável aberto ou um tablet
    Quando toco numa sessão da agenda
    Então o detalhe abre ao lado da agenda, que continua à vista
    E a sessão aberta fica marcada na lista
    E "Fechar a palestra" volta a mostrar "Escolha uma palestra"
    E se eu fechar o aparelho, a palestra continua aberta, agora na tela inteira

  Cenário: Puxar a agenda para atualizar
    Quando puxo a agenda para baixo
    Então a agenda é baixada de novo
    E ela também se atualiza sozinha quando volto para o app
