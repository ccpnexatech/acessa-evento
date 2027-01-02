/** As demonstrações "Veja como funciona" dos trabalhos, do certificado e da opinião, com os exemplos do quadro (ADR 0060). */
import type { Guia } from '@acessa-evento/ui';

export const GUIAS_DO_FIM = {
  trabalhos: {
    titulo: 'Colocar um trabalho', onde: 'na programação',
    campos: [
      { nome: 'Título', exemplo: 'Libras na escola rural', legenda: 'É o que o público lê.', lugar: 'titulo', resultado: 'Libras na escola rural' },
      { nome: 'Quem fez', exemplo: 'Ana Beatriz', legenda: 'Quem avalia não vê o nome.', lugar: 'frase', resultado: 'Ana Beatriz' },
      { nome: 'Situação', exemplo: 'Aprovado', legenda: 'Só o aprovado aparece.', lugar: 'dono', resultado: 'Situação: aprovado' },
    ],
  },
  certificado: {
    titulo: 'Certificado', onde: 'no fim do evento', emCima: 'Já vem pronto',
    campos: [
      { nome: 'Quem recebe?', exemplo: 'Quem veio', legenda: 'O app sabe quem entrou.', lugar: 'titulo', resultado: 'Seu certificado chegou' },
      { nome: 'Mostrar as horas', exemplo: 'Ligado', legenda: 'Muita gente precisa delas.', lugar: 'frase', resultado: '16 horas de participação' },
      { nome: 'Mandar sozinho', exemplo: 'Ligado', legenda: 'Você não precisa fazer nada.', lugar: 'dono', resultado: 'Enviado para quem veio' },
    ],
  },
  opiniao: {
    titulo: 'Nova pergunta', onde: 'no fim do último dia',
    campos: [
      { nome: 'Pergunta', exemplo: 'O que você mudaria?', legenda: 'Vai para quem foi.', lugar: 'titulo', resultado: 'O que você mudaria?' },
      { nome: 'Resposta', exemplo: 'Texto', legenda: 'Chega para você sem o nome.', lugar: 'frase', resultado: 'Escreva com as suas palavras' },
    ],
  },
} as const satisfies Record<string, Guia>;
