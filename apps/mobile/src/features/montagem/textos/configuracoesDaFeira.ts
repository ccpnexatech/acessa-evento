/** O que cada peça pergunta e os ajustes dela: de quem aparece, de quem ajuda e do que vem depois. Textos do quadro (ADR 0060). */
import type { ConfiguracaoDaPeca } from './configuracao';

export const CONFIGURACOES_DA_FEIRA: Readonly<Record<'expositores' | 'patrocinadores' | 'percursos' | 'trabalhos' | 'equipe' | 'certificado' | 'opiniao', ConfiguracaoDaPeca>> = {
  expositores: {
    titulo: 'Expositores', novo: 'Novo expositor',
    vazio: 'Ninguém ainda. Convide o primeiro expositor.',
    campos: [{ rotulo: 'Nome', exemplo: 'Marca ou pessoa' }, { rotulo: 'Estande', exemplo: 'A1', antes: 'Estande ' }],
    rotuloDaEscolha: 'Contrato', escolhas: ['Convidado', 'Contrato enviado', 'Assinado'],
    ajustes: [{ texto: 'Mostrar no mapa do evento', ligado: true }, { texto: 'Cada um cuida da própria página', ligado: true }, { texto: 'Marcar horário de montagem', ligado: false }],
  },
  patrocinadores: {
    titulo: 'Patrocinadores', novo: 'Novo patrocinador',
    vazio: 'Ninguém ainda. Coloque a primeira marca.',
    campos: [{ rotulo: 'Nome', exemplo: 'Marca' }],
    rotuloDaEscolha: 'Como aparece', escolhas: ['Principal', 'Apoio'],
    ajustes: [{ texto: 'Mostrar na página do evento', ligado: true }, { texto: 'Mostrar no ingresso', ligado: false }],
  },
  percursos: {
    titulo: 'Percursos', novo: 'Novo percurso',
    vazio: 'Nenhum ainda. Coloque o primeiro percurso.',
    campos: [{ rotulo: 'Nome', exemplo: '5 km' }, { rotulo: 'Largada', exemplo: '6h, no pórtico', antes: 'Largada: ' }, { rotulo: 'Chegada', exemplo: 'No mesmo lugar', antes: 'Chegada: ' }],
    rotuloDaEscolha: 'Caminho', escolhas: ['Plano', 'Com subida'],
    ajustes: [{ texto: 'Aceitar corredor com guia', ligado: true }, { texto: 'Largada separada para cadeira de rodas', ligado: true }, { texto: 'Água a cada quilômetro', ligado: false }],
  },
  trabalhos: {
    titulo: 'Trabalhos', novo: 'Colocar um trabalho',
    vazio: 'Os trabalhos enviados aparecem aqui.',
    campos: [{ rotulo: 'Título', exemplo: 'Título do trabalho' }, { rotulo: 'Quem fez', exemplo: 'Nome de quem fez' }],
    rotuloDaEscolha: 'Situação', escolhas: ['Recebido', 'Em avaliação', 'Aprovado'],
    ajustes: [{ texto: 'Avaliar sem ver o nome', ligado: true }, { texto: 'Aceitar trabalho em vídeo, em Libras', ligado: true }, { texto: 'Pedir resumo em linguagem simples', ligado: false }],
  },
  equipe: {
    titulo: 'Equipe', novo: 'Convidar alguém',
    vazio: 'Convide alguém para dividir o trabalho.',
    campos: [{ rotulo: 'Nome', exemplo: 'Nome da pessoa' }, { rotulo: 'E-mail', exemplo: 'Para mandar o convite' }],
    rotuloDaEscolha: 'Cuida de', escolhas: ['Portaria', 'Programação', 'Ingressos', 'Expositores', 'Avisos', 'Tudo'],
    ajustes: [{ texto: 'Portaria recebe os pedidos de ajuda', ligado: true }, { texto: 'Avisar você quando alguém mudar algo', ligado: true }],
  },
  certificado: {
    titulo: 'Certificado',
    pergunta: 'Quem recebe?', respostas: ['Quem veio', 'Quem ficou até o fim'],
    ajustes: [{ texto: 'Mostrar as horas', ligado: true }, { texto: 'Mandar sozinho quando o evento acabar', ligado: true }, { texto: 'Dar certificado a quem falou', ligado: true }],
  },
  opiniao: {
    titulo: 'Opinião de quem foi', novo: 'Nova pergunta',
    vazio: 'Escreva a primeira pergunta.',
    campos: [{ rotulo: 'Pergunta', exemplo: 'O que você mudaria?' }],
    rotuloDaEscolha: 'Resposta', escolhas: ['Notas', 'Texto', 'Sim ou não'],
    ajustes: [{ texto: 'Responder sem dizer o nome', ligado: true }, { texto: 'Mandar no fim do último dia', ligado: true }],
  },
};
