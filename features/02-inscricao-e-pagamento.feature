# language: pt
@mvp @inscricao
Funcionalidade: Descobrir o evento, inscrever-se e pagar
  Como pessoa interessada no evento
  Quero me inscrever e pagar pelo app
  Para sair com o ingresso pronto no celular

  Contexto:
    Dado que o evento "COCAL 2026" está com inscrições abertas
    E o provedor de pagamento é o adaptador simulado

  Cenário: Ver o evento sem estar logado
    Dado que não estou logado
    Quando abro "COCAL 2026" em "Eventos"
    Então vejo datas, local, acessibilidade oferecida e programação resumida
    E vejo o botão "Inscrever-se"

  Cenário: Filtrar eventos com Libras
    Dado que estou em "Eventos"
    Quando ligo o filtro "Com Libras"
    Então só vejo eventos que oferecem intérprete de Libras

  Cenário: Buscar por nome, cidade ou termo-chave
    Dado que estou em "Explorar"
    Quando busco "forro"
    Então vejo os eventos com "forró" no nome, no local ou nos termos-chave, com ou sem acento
    E a contagem diz quantos eventos achou

  Cenário: Filtrar pela categoria do evento
    Dado que estou em "Explorar"
    Quando escolho a categoria "Shows"
    Então só vejo shows
    E cada cartão diz a categoria com nome e ícone, nunca só com cor

  Cenário: Nenhum evento com os filtros
    Dado que estou em "Explorar" com a categoria "Congressos" e a busca "forró"
    Quando nenhum evento combina
    Então vejo "Nenhum evento com esses filtros."
    E o botão "Limpar filtros" volta para todos os eventos

  Cenário: Para você, pelo que contei nas boas-vindas
    Dado que escolhi "Com Libras" e "Shows" nas boas-vindas
    Quando abro "Explorar" sem filtros
    Então os eventos que combinam aparecem primeiro, em "Para você"

  Cenário: Meus eventos antes da vitrine
    Dado que tenho ingresso para "COCAL 2026" e para "Feira do Livro"
    Quando abro "Explorar" sem filtros
    Então vejo "Seus eventos (2)" no topo, com um cartão escuro para cada um
    E tocar num deles abre a página do evento

  Cenário: Lista separada por mês
    Quando abro "Explorar"
    Então os eventos ficam em grupos por mês, como "Julho de 2026", cada um com a contagem
    E cada evento é um cartão separado, que entra na tela um depois do outro
    E enquanto a lista carrega vejo o desenho dos cartões, e o leitor de tela ouve "Carregando eventos"

  Cenário: Página do evento diz quem organiza
    Quando abro "COCAL 2026"
    Então vejo a categoria, os termos-chave, o nome da organização e a mesa organizadora

  Cenário: Inscrição cria a conta quando a pessoa não tem
    Dado que não estou logado
    Quando toco em "Inscrever-se"
    E escolho o ingresso "Congressista"
    E informo e-mail e nome no crachá
    Então a conta é criada no primeiro acesso, com o mesmo código por e-mail

  Cenário: Ingresso esgotado não pode ser escolhido
    Dado que o ingresso "Um dia" está esgotado
    Quando vejo os tipos de ingresso
    Então a opção "Um dia" aparece riscada com o texto "Esgotado"
    E não consigo selecioná-la

  Cenário: Pedir recursos de acessibilidade na inscrição
    Quando ligo "Intérprete de Libras" na inscrição
    Então a organização vê esse pedido no painel do evento
    E o pedido é apagado 30 dias depois do fim do evento

  Cenário: Pagamento por Pix aprovado
    Dado que estou no passo "Pagamento"
    Então vejo o aviso "Ambiente de teste. Nenhum dinheiro é cobrado."
    Quando escolho "Pix" e toco em "Gerar código Pix"
    E o adaptador simulado aprova o pagamento
    Então vejo "Você está no COCAL 2026"
    E o ingresso aparece na aba "Ingresso" e funciona sem internet
    E recebo o recibo por e-mail

  Cenário: Pagamento recusado
    Dado que estou no passo "Pagamento"
    Quando o adaptador simulado recusa o cartão
    Então vejo "Pagamento não aprovado. Tente outro cartão ou pague com Pix."
    E nenhum ingresso é emitido

  Cenário: Não cobrar duas vezes
    Dado que toquei em "Pagar" e a internet caiu
    Quando a conexão volta e toco em "Pagar" de novo
    Então o mesmo pedido é consultado pela chave de idempotência
    E não existe uma segunda cobrança

  Cenário: Cartão com a foto da capa
    Dado que a organização pôs uma foto de capa com a descrição "Banda de forró no palco"
    Quando abro "Explorar"
    Então o cartão do evento mostra a foto, a data grande, o nome, quando e onde
    E o leitor de tela diz "Banda de forró no palco"
    E a acessibilidade oferecida aparece como ícones, e por extenso na página do evento

  Cenário: Evento sem foto
    Dado que o evento não tem foto de capa
    Então a página do evento abre com a gravura de bandeirolas na cor do evento

  Cenário: Lista e evento lado a lado no dobrável aberto
    Dado que uso um celular dobrável aberto ou um tablet
    Quando toco num evento em "Explorar"
    Então a página do evento abre ao lado da lista, que continua à vista
    E o cartão do evento aberto fica marcado
    E "Fechar o evento" volta a mostrar "Escolha um evento"
    E se eu fechar o aparelho, o evento continua aberto, agora na tela inteira

  Cenário: Compartilhar o evento com um amigo
    Dado que estou na página de um evento
    Quando toco em "Compartilhar o evento"
    Então o menu de compartilhar do celular abre com o nome, as datas, o local e o link do evento
    E quem recebe o link no WhatsApp vê a prévia com a foto da capa e a acessibilidade oferecida
    E a página do link tem o botão "Abrir no app Acessa Evento"

  Cenário: Link de um evento que saiu do ar
    Quando alguém abre o link de um evento que não existe mais
    Então vê "Evento não encontrado"

  Cenário: Puxar a lista para ver o que há de novo
    Dado que estou em "Explorar"
    Quando puxo a lista para baixo
    Então os eventos são buscados de novo
    E quem usa leitor de tela tem "Tentar de novo" quando a busca falha

  Cenário: Explorar sem internet
    Dado que já abri o Explorar com internet neste celular
    Quando abro o Explorar sem internet
    Então vejo a última lista salva e "Sem internet", com a hora em que ela foi salva
    E os filtros e a busca funcionam nessa lista
