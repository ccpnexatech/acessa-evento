/** Chamadas de quem cuida de um evento aberto: a lista dos eventos, quem vai, os avisos, adiar e cancelar. */
import type { Requisitor } from '../../shared/api/cliente';
import type { MeuEvento, PessoaDoEvento } from './modelo';

export type ParaQuem = 'todos' | 'quem_entrou' | 'quem_falta';
export interface Recado { readonly titulo: string; readonly corpo: string; readonly para: ParaQuem; readonly urgente: boolean }

export interface ApiConducao {
  meusEventos(): Promise<readonly MeuEvento[]>;
  pessoas(slug: string, busca: string): Promise<readonly PessoaDoEvento[]>;
  reenviar(slug: string, ingressoId: string): Promise<void>;
  devolver(ingressoId: string): Promise<void>;
  avisar(slug: string, recado: Recado): Promise<void>;
  adiar(slug: string, valores: { readonly inicio: string; readonly fim: string; readonly motivo: string }): Promise<void>;
  cancelar(slug: string, motivo: string): Promise<void>;
}

export function apiConducao(requisitar: Requisitor): ApiConducao {
  const raiz = (slug: string, resto = '') => `/organizador/eventos/${encodeURIComponent(slug)}${resto}`;
  const ler = async <Corpo>(caminho: string): Promise<Corpo> => {
    const { dados } = await requisitar<Corpo>('GET', caminho, {});
    if (dados === undefined) throw new Error('Resposta vazia do servidor.');
    return dados;
  };
  const enviar = async (caminho: string, corpo?: unknown) => { await requisitar('POST', caminho, corpo === undefined ? {} : { corpo }); };
  return {
    meusEventos: async () => (await ler<{ eventos: MeuEvento[] }>('/organizador/inicio')).eventos,
    pessoas: async (slug, busca) => (await ler<{ pessoas: PessoaDoEvento[] }>(raiz(slug, `/pessoas${busca ? `?q=${encodeURIComponent(busca)}` : ''}`))).pessoas,
    reenviar: (slug, id) => enviar(raiz(slug, `/pessoas/${id}/reenviar`)),
    devolver: (id) => enviar(`/organizador/ingressos/${id}/devolver`),
    avisar: (slug, recado) => enviar(raiz(slug, '/avisos'), recado),
    adiar: (slug, valores) => enviar(raiz(slug, '/adiar'), valores),
    cancelar: (slug, motivo) => enviar(raiz(slug, '/cancelar'), { motivo }),
  };
}
