/** Chamados e conversa com a equipe no dia do evento (feature 15). */
import type { Requisitor } from '../api/cliente';
import type { Ajuda } from '../vitrine/vocabulario';
import { SEM_CHAMADO } from './tipos';
import type { ChamadoDaEquipe, Mensagem, SituacaoDoChamado } from './tipos';

export type AcaoDaEquipe = 'vou' | 'passar' | 'achei';

export interface ApiChamados {
  meu(slug: string): Promise<SituacaoDoChamado>;
  chamar(slug: string, lugar: string, ajudas: readonly Ajuda[]): Promise<SituacaoDoChamado>;
  escrever(slug: string, texto: string): Promise<SituacaoDoChamado>;
  encerrar(slug: string): Promise<void>;
  doEvento(slug: string): Promise<readonly ChamadoDaEquipe[]>;
  mensagens(id: string): Promise<readonly Mensagem[]>;
  atender(id: string, acao: AcaoDaEquipe): Promise<void>;
  responder(id: string, texto: string): Promise<readonly Mensagem[]>;
}

export function apiChamados(requisitar: Requisitor): ApiChamados {
  const meu = (slug: string) => `/eventos/${encodeURIComponent(slug)}/chamado`;
  const conversa = (id: string) => `/chamados/${encodeURIComponent(id)}/mensagens`;
  return {
    meu: async (slug) => (await requisitar<SituacaoDoChamado>('GET', meu(slug))).dados ?? SEM_CHAMADO,
    chamar: async (slug, lugar, ajudas) => (await requisitar<SituacaoDoChamado>('PUT', meu(slug), { corpo: { lugar, ajudas } })).dados ?? SEM_CHAMADO,
    escrever: async (slug, texto) => (await requisitar<SituacaoDoChamado>('POST', `${meu(slug)}/mensagens`, { corpo: { texto } })).dados ?? SEM_CHAMADO,
    encerrar: async (slug) => { await requisitar('DELETE', meu(slug)); },
    doEvento: async (slug) => (await requisitar<{ chamados: ChamadoDaEquipe[] }>('GET', `${meu(slug)}s`)).dados?.chamados ?? [],
    mensagens: async (id) => (await requisitar<{ mensagens: Mensagem[] }>('GET', conversa(id))).dados?.mensagens ?? [],
    atender: async (id, acao) => { await requisitar('PATCH', `/chamados/${encodeURIComponent(id)}`, { corpo: { acao } }); },
    responder: async (id, texto) => (await requisitar<{ mensagens: Mensagem[] }>('POST', conversa(id), { corpo: { texto } })).dados?.mensagens ?? [],
  };
}
