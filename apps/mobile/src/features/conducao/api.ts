/** Chamadas de quem conduz o evento, incluindo as listas das peças (programação, percursos, avisos...). */
import type { Requisitor } from '../../shared/api/cliente';
import type { EventoConduzido, MeuEvento, PessoaDoEvento } from './modelo';
import type { Semana } from './semana';

export type Item = Readonly<Record<string, unknown>> & { readonly id: string };
export type Valores = Readonly<Record<string, unknown>>;
export type Abertura = 'aberto' | 'em_conferencia';

export interface ApiConducao {
  meusEventos(): Promise<readonly MeuEvento[]>;
  evento(slug: string): Promise<EventoConduzido>;
  alterar(slug: string, valores: Valores): Promise<void>;
  abrir(slug: string): Promise<Abertura>;
  adiar(slug: string, valores: { readonly inicio: string; readonly fim: string; readonly motivo: string }): Promise<number>;
  cancelar(slug: string, motivo: string): Promise<number>;
  pessoas(slug: string, busca: string): Promise<readonly PessoaDoEvento[]>;
  reenviar(slug: string, ingressoId: string): Promise<void>;
  devolver(ingressoId: string): Promise<void>;
  semana(slug: string): Promise<Semana>;
  itens(slug: string, lista: string): Promise<readonly Item[]>;
  criarItem(slug: string, lista: string, valores: Valores): Promise<void>;
  alterarItem(slug: string, lista: string, id: string, valores: Valores): Promise<void>;
  apagarItem(slug: string, lista: string, id: string): Promise<void>;
}

export function apiConducao(requisitar: Requisitor): ApiConducao {
  const raiz = (slug: string, resto = '') => `/organizador/eventos/${encodeURIComponent(slug)}${resto}`;
  const pedir = async <Corpo>(metodo: 'GET' | 'POST', caminho: string, corpo?: unknown): Promise<Corpo> => {
    const { dados } = await requisitar<Corpo>(metodo, caminho, corpo === undefined ? {} : { corpo });
    if (dados === undefined) throw new Error('Resposta vazia do servidor.');
    return dados;
  };
  const enviar = async (metodo: 'POST' | 'PATCH' | 'DELETE', caminho: string, corpo?: unknown) => { await requisitar(metodo, caminho, corpo === undefined ? {} : { corpo }); };
  return {
    meusEventos: async () => (await pedir<{ eventos: MeuEvento[] }>('GET', '/organizador/inicio')).eventos,
    evento: async (slug) => (await pedir<{ evento: EventoConduzido }>('GET', raiz(slug))).evento,
    alterar: (slug, valores) => enviar('PATCH', raiz(slug), valores),
    abrir: async (slug) => (await pedir<{ situacao: Abertura }>('POST', raiz(slug, '/abrir'))).situacao,
    adiar: async (slug, valores) => (await pedir<{ avisados: number }>('POST', raiz(slug, '/adiar'), valores)).avisados,
    cancelar: async (slug, motivo) => (await pedir<{ avisados: number }>('POST', raiz(slug, '/cancelar'), { motivo })).avisados,
    pessoas: async (slug, busca) => (await pedir<{ pessoas: PessoaDoEvento[] }>('GET', raiz(slug, `/pessoas${busca ? `?q=${encodeURIComponent(busca)}` : ''}`))).pessoas,
    reenviar: (slug, id) => enviar('POST', raiz(slug, `/pessoas/${id}/reenviar`)),
    devolver: (id) => enviar('POST', `/organizador/ingressos/${id}/devolver`),
    semana: (slug) => pedir<Semana>('GET', raiz(slug, '/semana')),
    itens: async (slug, lista) => (await pedir<{ itens: Item[] }>('GET', raiz(slug, `/${lista}`))).itens,
    criarItem: (slug, lista, valores) => enviar('POST', raiz(slug, `/${lista}`), valores),
    alterarItem: (slug, lista, id, valores) => enviar('PATCH', raiz(slug, `/${lista}/${id}`), valores),
    apagarItem: (slug, lista, id) => enviar('DELETE', raiz(slug, `/${lista}/${id}`)),
  };
}
