/** As demonstrações "Veja como funciona" de como as pessoas entram, com os exemplos do quadro (ADR 0060). */
import type { Guia } from '@acessa-evento/ui';

export const GUIAS_DA_ENTRADA = {
  lotes: {
    titulo: 'Novo lote', onde: 'ao escolher o ingresso',
    campos: [
      { nome: 'Nome', exemplo: 'Primeiro lote', legenda: 'Diz qual lote está valendo.', lugar: 'titulo', resultado: 'Primeiro lote' },
      { nome: 'Preço em reais', exemplo: '40', legenda: 'A meia é calculada sozinha.', lugar: 'frase', resultado: 'R$ 40, meia R$ 20' },
      { nome: 'Vagas', exemplo: '100', legenda: 'Quando acabam, vem o próximo.', lugar: 'dono', resultado: '100 vagas neste lote' },
      { nome: 'Vira quando', exemplo: 'As vagas acabam', legenda: 'Ou num dia que você escolher.', lugar: 'dono', resultado: 'Vira depois de 100 vagas' },
    ],
  },
  cupom: {
    titulo: 'Novo cupom', onde: 'na hora de pagar',
    campos: [
      { nome: 'Código', exemplo: 'AMIGOS', legenda: 'É o que a pessoa digita.', lugar: 'titulo', resultado: 'Cupom AMIGOS' },
      { nome: 'Desconto em %', exemplo: '20', legenda: 'O preço já aparece menor.', lugar: 'frase', resultado: 'De R$ 60 por R$ 48' },
      { nome: 'Quantas vezes pode usar', exemplo: '50', legenda: 'Depois disso, ele para.', lugar: 'dono', resultado: 'Usado 0 de 50 vezes' },
      { nome: 'Vale para', exemplo: 'Todos', legenda: 'Ou só para quem paga inteira.', lugar: 'etiqueta', resultado: 'Inteira e meia' },
    ],
  },
  perguntas: {
    titulo: 'Nova pergunta', onde: 'na inscrição',
    campos: [
      { nome: 'Pergunta', exemplo: 'Tamanho da camiseta?', legenda: 'Uma pergunta por vez.', lugar: 'titulo', resultado: 'Tamanho da camiseta?' },
      { nome: 'Por que você pergunta', exemplo: 'Para separar o kit', legenda: 'Quem entende, responde.', lugar: 'frase', resultado: 'Para separar o kit' },
      { nome: 'Resposta', exemplo: 'Escolha', legenda: 'Tocar é mais fácil que escrever.', lugar: 'etiqueta', resultado: 'P, M ou G' },
    ],
  },
  espera: {
    titulo: 'Lista de espera', onde: 'quando abre uma vaga', emCima: 'Já vem ligado',
    campos: [
      { nome: 'Chamar o próximo', exemplo: 'Ligado', legenda: 'Você não precisa fazer nada.', lugar: 'titulo', resultado: 'Abriu uma vaga e ela é sua' },
      { nome: 'Dar um dia para responder', exemplo: 'Ligado', legenda: 'Sem resposta, passa adiante.', lugar: 'frase', resultado: 'Responda até amanhã' },
      { nome: 'Mostrar a posição na lista', exemplo: 'Ligado', legenda: 'Ninguém precisa perguntar.', lugar: 'etiqueta', resultado: 'Você era o 1º da lista' },
    ],
  },
  idade: {
    titulo: 'Idade e documentos', onde: 'antes de pagar', emCima: 'Você escolhe',
    campos: [
      { nome: 'A partir de quantos anos?', exemplo: '16', legenda: 'A pessoa lê antes de pagar.', lugar: 'titulo', resultado: 'A partir de 16 anos' },
      { nome: 'Menor só com responsável', exemplo: 'Ligado', legenda: 'Só se você quiser.', lugar: 'frase', resultado: 'Menor de 18 entra com responsável' },
      { nome: 'Conferir a meia na entrada', exemplo: 'Ligado', legenda: 'Ela já leva o documento.', lugar: 'etiqueta', resultado: 'Leve o documento da meia' },
    ],
  },
} as const satisfies Record<string, Guia>;
