/** As demonstrações "Veja como funciona" do evento, da programação, das salas e de quem fala, com os exemplos do quadro (ADR 0060). */
import type { Guia } from '@acessa-evento/ui';

export const GUIAS_DO_EVENTO = {
  criar: {
    titulo: 'Novo evento', onde: 'quando você abrir',
    campos: [
      { nome: 'Nome do evento', exemplo: 'Mostra Arte do Barro', legenda: 'Dá para mudar depois.', lugar: 'titulo', resultado: 'Mostra Arte do Barro' },
      { nome: 'Tipo', exemplo: 'Feira ou exposição', legenda: 'O app sugere o que ela costuma ter.', lugar: 'dono', resultado: 'Ninguém vê até você abrir' },
    ],
  },
  programacao: {
    titulo: 'Nova atividade', onde: 'na programação',
    campos: [
      { nome: 'Nome', exemplo: 'Abertura', legenda: 'Curto é melhor.', lugar: 'titulo', resultado: 'Abertura' },
      { nome: 'Começa', exemplo: '10h', legenda: 'O app põe na ordem.', lugar: 'frase', resultado: 'Às 10h' },
      { nome: 'Sala', exemplo: 'Auditório', legenda: 'Se já tiver algo lá, o app avisa.', lugar: 'frase', resultado: 'Às 10h, no Auditório' },
    ],
  },
  salas: {
    titulo: 'Nova sala', onde: 'na programação',
    campos: [
      { nome: 'Nome', exemplo: 'Sala 1', legenda: 'Igual à placa da porta.', lugar: 'titulo', resultado: 'Sala 1' },
      { nome: 'Onde fica', exemplo: 'Primeiro andar, com elevador', legenda: 'Para ninguém se perder.', lugar: 'frase', resultado: 'Primeiro andar, com elevador' },
      { nome: 'Lugares', exemplo: '60', legenda: 'Para você não lotar.', lugar: 'dono', resultado: 'Cabem 60 pessoas' },
      { nome: 'Como se chega', exemplo: 'Sem degraus', legenda: 'Quem usa cadeira já sabe.', lugar: 'etiqueta', resultado: 'Sem degraus' },
    ],
  },
  palestrantes: {
    titulo: 'Mandar convite', onde: 'na página do evento', emCima: 'A pessoa escreve',
    campos: [
      { nome: 'Nome', exemplo: 'Bruno Lima', legenda: 'Você só manda o convite.', lugar: 'titulo', resultado: 'Bruno Lima' },
      { nome: 'O que faz', exemplo: 'Professor de Libras', legenda: 'Você confere antes.', lugar: 'frase', resultado: 'Professor de Libras' },
    ],
  },
} as const satisfies Record<string, Guia>;
