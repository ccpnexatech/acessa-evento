/** Chamadas de "Montar meu evento" (docs/api.md, área do organizador). */
import { ErroApi } from '../../shared/api/cliente';
import type { Requisitor } from '../../shared/api/cliente';
import type { RecursoEvento, TipoEvento } from '../../shared/vitrine/vocabulario';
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
}

export function apiOrganizar(requisitar: Requisitor, sufixo: () => string = () => Math.random().toString(36).slice(2, 6)): ApiOrganizar {
  return {
    async organizacoes() {
      const r = await requisitar<{ organizacoes?: OrganizacaoMinha[] }>('GET', '/organizador/inicio');
      return r.dados?.organizacoes ?? [];
    },
    async criarOrganizacao(nome) {
      const r = await requisitar<{ id: string }>('POST', '/organizador/organizacoes', { corpo: { nome } });
      if (!r.dados) throw new Error('Resposta vazia do servidor.');
      return r.dados.id;
    },
    async criarEvento(organizacaoId, evento) {
      const caminho = `/organizador/organizacoes/${encodeURIComponent(organizacaoId)}/eventos`;
      const enviar = async (slug: string) => (await requisitar<{ slug: string }>('POST', caminho, { corpo: { ...evento, slug } })).dados?.slug ?? slug;
      try {
        return await enviar(evento.slug);
      } catch (e) {
        if (!(e instanceof ErroApi) || e.status !== 409) throw e;
        return enviar(`${evento.slug.slice(0, 54)}-${sufixo()}`);
      }
    },
    async completar(slug, dados) {
      await requisitar('PATCH', `/organizador/eventos/${encodeURIComponent(slug)}`, { corpo: dados });
    },
  };
}
