/** Chamadas da foto da capa de um evento já criado (ADR 0048). */
import type { Requisitor } from '../../shared/api/cliente';
import type { CapaDoEvento } from './capa';

export interface ApiDaCapa {
  /** Foto atual de um evento já criado. */
  capa(slug: string): Promise<CapaDoEvento>;
  /** Troca a foto; `null` tira a foto. */
  trocarCapa(slug: string, capa: { capaUrl: string; capaDescricao: string } | null): Promise<void>;
}

type RespostaDoEvento = { evento: { nome: string; papeis: string[]; capaUrl?: string | null; capaDescricao?: string | null } };

export function apiDaCapa(requisitar: Requisitor): ApiDaCapa {
  const caminho = (slug: string) => `/organizador/eventos/${encodeURIComponent(slug)}`;
  return {
    async capa(slug) {
      const respostaHttp = await requisitar<RespostaDoEvento>('GET', caminho(slug));
      if (!respostaHttp.dados) throw new Error('Resposta vazia do servidor.');
      const evento = respostaHttp.dados.evento;
      // Quem é da organização (dono, admin) conta como admin do evento (política evento_alterar).
      const podeTrocar = evento.papeis.some((papel) => papel === 'admin' || papel === 'dono');
      return { nome: evento.nome, capaUrl: evento.capaUrl ?? null, capaDescricao: evento.capaDescricao ?? null, podeTrocar };
    },
    async trocarCapa(slug, capa) {
      await requisitar('PATCH', caminho(slug), { corpo: capa ?? { capaUrl: null, capaDescricao: null } });
    },
  };
}
