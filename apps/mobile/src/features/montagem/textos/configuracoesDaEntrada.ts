/** O que cada peça pergunta e os ajustes dela: de como as pessoas entram. Textos do quadro (ADR 0060). */
import type { ConfiguracaoDaPeca } from './configuracao';

export const CONFIGURACOES_DA_ENTRADA: Readonly<Record<'lotes' | 'cupom' | 'espera' | 'perguntas' | 'idade' | 'kit', ConfiguracaoDaPeca>> = {
  lotes: {
    titulo: 'Lotes', novo: 'Novo lote',
    vazio: 'Um lote muda o preço por data ou por vaga.',
    campos: [{ rotulo: 'Nome', exemplo: 'Primeiro lote' }, { rotulo: 'Preço em reais', exemplo: '60', numero: true, antes: 'R$ ' }, { rotulo: 'Vagas', exemplo: '100', numero: true, depois: ' vagas' }],
    rotuloDaEscolha: 'Vira quando', escolhas: ['As vagas acabam', 'Chega a data'],
    nota: 'A meia-entrada entra sozinha em cada lote, porque é lei.',
    ajustes: [{ texto: 'Mostrar o preço da meia junto', ligado: true }, { texto: 'Acompanhante de pessoa com deficiência não paga', ligado: false }, { texto: 'Mostrar quantas vagas faltam', ligado: false }],
  },
  cupom: {
    titulo: 'Cupom', novo: 'Novo cupom',
    vazio: 'Crie um código e escolha o desconto.',
    campos: [{ rotulo: 'Código', exemplo: 'AMIGOS' }, { rotulo: 'Desconto em %', exemplo: '20', numero: true, depois: '% de desconto' }, { rotulo: 'Quantas vezes pode usar', exemplo: '50', numero: true, antes: 'até ', depois: ' vezes' }],
    rotuloDaEscolha: 'Vale para', escolhas: ['Todos', 'Só inteira'],
    ajustes: [{ texto: 'Um por pessoa', ligado: true }, { texto: 'Avisar quando estiver acabando', ligado: false }],
  },
  espera: {
    titulo: 'Lista de espera', texto: 'Começa sozinha quando as vagas acabam.',
    tituloDosAjustes: 'Como funciona',
    ajustes: [{ texto: 'Chamar o próximo quando abrir vaga', ligado: true }, { texto: 'Dar um dia para a pessoa responder', ligado: true }, { texto: 'Mostrar a posição na lista', ligado: true }],
  },
  perguntas: {
    titulo: 'Perguntas na inscrição', novo: 'Nova pergunta',
    vazio: 'Pergunte só o que você vai usar.',
    campos: [{ rotulo: 'Pergunta', exemplo: 'Qual é o tamanho da camiseta?' }, { rotulo: 'Por que você pergunta', exemplo: 'Para separar o kit' }],
    rotuloDaEscolha: 'Resposta', escolhas: ['Texto', 'Sim ou não', 'Escolha'],
    ajustes: [{ texto: 'A pessoa pode pular', ligado: true }, { texto: 'Mostrar por que você pergunta', ligado: true }],
  },
  idade: {
    titulo: 'Idade e documentos',
    pergunta: 'A partir de quantos anos?', respostas: ['Livre', '10', '12', '14', '16', '18'],
    tituloDosAjustes: 'Na entrada',
    nota: 'Cão-guia entra sempre, por lei.',
    ajustes: [{ texto: 'Menor entra só com responsável', ligado: false }, { texto: 'Pedir documento na entrada', ligado: false }, { texto: 'Conferir a meia na entrada', ligado: true }],
  },
  kit: {
    titulo: 'Retirada do kit', novo: 'Novo lugar de retirada',
    vazio: 'Diga onde e quando as pessoas pegam o kit.',
    campos: [{ rotulo: 'Lugar', exemplo: 'Loja, tenda, portaria' }, { rotulo: 'Dia e hora', exemplo: 'Sábado, das 9h às 17h' }],
    rotuloDaEscolha: 'Entrada', escolhas: ['Sem degraus', 'Com degraus'],
    ajustes: [{ texto: 'Outra pessoa pode retirar', ligado: true }, { texto: 'Pedir documento', ligado: true }],
  },
};
