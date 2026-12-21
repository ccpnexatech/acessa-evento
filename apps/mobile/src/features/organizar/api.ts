/** Chamadas de "Montar meu evento" (docs/api.md, área do organizador). */
import { ErroApi } from '../../shared/api/cliente';
import type { Requisitor } from '../../shared/api/cliente';
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';
import type { CapaDoEvento } from './capa';
import type { OrganizacaoMinha } from './modelo';

export interface NovoEvento {
  readonly nome: string;
  readonly slug: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly tipo: TipoEvento;
  readonly termos: readonly string[];
}

export interface ApiOrganizar {
  organizacoes(): Promise<OrganizacaoMinha[]>;
  criarOrganizacao(nome: string): Promise<string>;
  /** Cria em rascunho. Se o endereço já existir, tenta uma vez com um final diferente. */
  criarEvento(organizacaoId: string, evento: NovoEvento): Promise<string>;
  completar(slug: string, dados: { recursosOferecidos: readonly RecursoEvento[]; descricao?: string; capaUrl?: string; capaDescricao?: string }): Promise<void>;
  /** Foto atual de um evento já criado (ADR 0048). */
  capa(slug: string): Promise<CapaDoEvento>;
  /** Troca a foto; `null` tira a foto. */
  trocarCapa(slug: string, capa: { capaUrl: string; capaDescricao: string } | null): Promise<void>;
}

/** O que "Montar meu evento" usa; a tela da capa usa `capa` e `trocarCapa`. */
export type ApiMontar = Pick<ApiOrganizar, 'organizacoes' | 'criarOrganizacao' | 'criarEvento' | 'completar'>;

export function apiOrganizar(requisitar: Requisitor, sufixo: () => string = () => Math.random().toString(36).slice(2, 6)): ApiOrganizar {
  return {
    async organizacoes() {
      const respostaHttp = await requisitar<{ organizacoes?: OrganizacaoMinha[] }>('GET', '/organizador/inicio');
      return respostaHttp.dados?.organizacoes ?? [];
    },
    async criarOrganizacao(nome) {
      const respostaHttp = await requisitar<{ id: string }>('POST', '/organizador/organizacoes', { corpo: { nome } });
      if (!respostaHttp.dados) throw new Error('Resposta vazia do servidor.');
      return respostaHttp.dados.id;
    },
    async criarEvento(organizacaoId, evento) {
      const caminho = `/organizador/organizacoes/${encodeURIComponent(organizacaoId)}/eventos`;
      const enviar = async (slug: string) => (await requisitar<{ slug: string }>('POST', caminho, { corpo: { ...evento, slug } })).dados?.slug ?? slug;
      try {
        return await enviar(evento.slug);
      } catch (erro) {
        if (!(erro instanceof ErroApi) || erro.status !== 409) throw erro;
        return enviar(`${evento.slug.slice(0, 54)}-${sufixo()}`);
      }
    },
    async completar(slug, dados) {
      await requisitar('PATCH', `/organizador/eventos/${encodeURIComponent(slug)}`, { corpo: dados });
    },
    async capa(slug) {
      type Resposta = { evento: { nome: string; papeis: string[]; capaUrl?: string | null; capaDescricao?: string | null } };
      const respostaHttp = await requisitar<Resposta>('GET', `/organizador/eventos/${encodeURIComponent(slug)}`);
      if (!respostaHttp.dados) throw new Error('Resposta vazia do servidor.');
      const evento = respostaHttp.dados.evento;
      // Quem é da organização (dono, admin) conta como admin do evento (política evento_alterar).
      const podeTrocar = evento.papeis.some((papel) => papel === 'admin' || papel === 'dono');
      return { nome: evento.nome, capaUrl: evento.capaUrl ?? null, capaDescricao: evento.capaDescricao ?? null, podeTrocar };
    },
    async trocarCapa(slug, capa) {
      await requisitar('PATCH', `/organizador/eventos/${encodeURIComponent(slug)}`, { corpo: capa ?? { capaUrl: null, capaDescricao: null } });
    },
  };
}
