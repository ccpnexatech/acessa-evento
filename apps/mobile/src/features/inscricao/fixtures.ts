/** Dados e API falsa compartilhados pelos testes da inscrição. */
import { ErroApi } from '../../shared/api/cliente';
import type { ApiInscricao, PedidoInscricao } from './api';
import type { DetalheEvento, Ingresso } from './modelo';

export const EVENTO: DetalheEvento = {
  id: 'e1', slug: 'cocal-2026', nome: 'COCAL 2026', inicio: '2026-07-01', fim: '2026-07-03', local: 'Centro de Eventos do Ceará',
  fuso: 'America/Fortaleza', descricao: 'Congresso de turismo.', inscricoesAbertas: true,
  recursosOferecidos: ['libras', 'legenda'], tipo: 'congresso', termos: ['turismo', 'negócios'],
  organizacao: 'Associação de Turismo', mesa: [{ nome: 'Rita Lima', cargo: 'Coordenação geral' }, { nome: 'João Sá', cargo: null }],
  destaques: [{ titulo: 'Abertura', inicio: '2026-07-01T12:00:00Z' }],
  tipos: [
    { id: 't1', nome: 'Congressista', descricao: 'Os três dias.', precoCentavos: 45000, esgotado: false },
    { id: 't3', nome: 'Um dia', descricao: null, precoCentavos: 12000, esgotado: true },
  ],
};

/** Show sem acessibilidade informada e com inscrições fechadas. */
export const OUTRO: DetalheEvento = {
  ...EVENTO, id: 'e2', slug: 'outro', nome: 'Outro evento', local: 'Juazeiro do Norte', recursosOferecidos: [], tipo: 'show', termos: ['forró'],
  inicio: '2026-08-10', fim: '2026-08-10', inscricoesAbertas: false,
};

export const INGRESSO: Ingresso = {
  id: 'i1', tipo: 'Congressista', nome: 'Caio Ponte', emitidoEm: '2026-11-09T12:00:00Z', qr: 'AE1.conteudo.assinatura', checkin: null,
  evento: { slug: 'cocal-2026', nome: 'COCAL 2026', inicio: '2026-07-01', fim: '2026-07-03', local: 'Centro de Eventos do Ceará' },
};

export type Chamada = { slug: string; chave: string; pedido: PedidoInscricao };

export function apiFalsa(responder: (chamada: Chamada) => Ingresso | Error = () => INGRESSO, parcial: Partial<ApiInscricao> = {}) {
  const chamadas: Chamada[] = [];
  const api: ApiInscricao = {
    eventos: jest.fn(async (filtros) => {
      const todos = [EVENTO, OUTRO];
      return todos.filter((evento) =>
        (!filtros?.recurso || evento.recursosOferecidos.includes(filtros.recurso))
        && (!filtros?.tipo || evento.tipo === filtros.tipo)
        && (!filtros?.busca || `${evento.nome} ${evento.local} ${(evento.termos ?? []).join(' ')}`.toLowerCase().includes(filtros.busca.toLowerCase())));
    }),
    evento: jest.fn(async () => EVENTO),
    inscrever: jest.fn(async (slug, chave, pedido) => {
      chamadas.push({ slug, chave, pedido });
      const resultado = responder({ slug, chave, pedido });
      if (resultado instanceof Error) throw resultado;
      return resultado;
    }),
    ingressos: jest.fn(async () => [INGRESSO]),
    ...parcial,
  };
  return { api, chamadas };
}

export const semRede = () => new ErroApi(0, 'sem_conexao', 'Sem internet.');
export const recusado = () => new ErroApi(402, 'pagamento_recusado', 'Pagamento não aprovado. Tente outro cartão ou pague com Pix.');
