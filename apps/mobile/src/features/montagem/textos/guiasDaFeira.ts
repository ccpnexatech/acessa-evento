/** As demonstrações "Veja como funciona" de quem aparece e dos lugares, com os exemplos do quadro (ADR 0060). */
import type { Guia } from '@acessa-evento/ui';

export const GUIAS_DA_FEIRA = {
  expositores: {
    titulo: 'Novo expositor', onde: 'no mapa do evento',
    campos: [
      { nome: 'Nome', exemplo: 'Cerâmica Dona Lúcia', legenda: 'É como o público procura.', lugar: 'titulo', resultado: 'Cerâmica Dona Lúcia' },
      { nome: 'Estande', exemplo: 'A2', legenda: 'Marca o lugar no mapa.', lugar: 'frase', resultado: 'Estande A2' },
      { nome: 'Contrato', exemplo: 'Convidado', legenda: 'Serve para você acompanhar.', lugar: 'dono', resultado: 'Contrato: convidado' },
    ],
  },
  patrocinadores: {
    titulo: 'Novo patrocinador', onde: 'na página do evento',
    campos: [
      { nome: 'Nome', exemplo: 'Casa do Oleiro', legenda: 'A marca aparece assim.', lugar: 'titulo', resultado: 'Casa do Oleiro' },
      { nome: 'Como aparece', exemplo: 'Principal', legenda: 'O principal vem primeiro.', lugar: 'etiqueta', resultado: 'Patrocínio principal' },
    ],
  },
  percursos: {
    titulo: 'Novo percurso', onde: 'na página do evento',
    campos: [
      { nome: 'Nome', exemplo: '5 km', legenda: 'É o que a pessoa escolhe.', lugar: 'titulo', resultado: '5 km' },
      { nome: 'Largada', exemplo: '6h, no pórtico', legenda: 'Ela já sabe onde ir.', lugar: 'frase', resultado: 'Largada às 6h, no pórtico' },
      { nome: 'Chegada', exemplo: 'No mesmo lugar', legenda: 'Ajuda quem vai esperar.', lugar: 'frase', resultado: 'Largada às 6h, no pórtico. Chegada no mesmo lugar' },
      { nome: 'Caminho', exemplo: 'Plano', legenda: 'Importa para quem usa cadeira.', lugar: 'etiqueta', resultado: 'Caminho plano' },
    ],
  },
  kit: {
    titulo: 'Novo lugar de retirada', onde: 'no ingresso',
    campos: [
      { nome: 'Lugar', exemplo: 'Tenda azul', legenda: 'Aonde a pessoa vai.', lugar: 'titulo', resultado: 'Pegue o kit na Tenda azul' },
      { nome: 'Dia e hora', exemplo: 'Sábado, das 9h às 17h', legenda: 'Quando ela pode ir.', lugar: 'frase', resultado: 'Sábado, das 9h às 17h' },
      { nome: 'Entrada', exemplo: 'Sem degraus', legenda: 'Quem usa cadeira já sabe.', lugar: 'etiqueta', resultado: 'Sem degraus' },
    ],
  },
  equipe: {
    titulo: 'Convidar alguém', onde: 'no celular dela', embaixo: 'Joana recebe',
    campos: [
      { nome: 'Nome', exemplo: 'Joana Reis', legenda: 'É quem vai ajudar.', lugar: 'titulo', resultado: 'Joana, venha ajudar' },
      { nome: 'E-mail', exemplo: 'joana@exemplo.com', legenda: 'O convite vai para lá.', lugar: 'dono', resultado: 'Convite vai por e-mail' },
      { nome: 'Cuida de', exemplo: 'Portaria', legenda: 'Ela só vê esta parte.', lugar: 'etiqueta', resultado: 'Cuida da portaria' },
    ],
  },
} as const satisfies Record<string, Guia>;
