/** Chamadas de quem monta um evento: o evento, as listas das peças, a equipe e a abertura. */
import type { Requisitor } from '../../shared/api/cliente';
import { registrosDaEquipe } from './equipe';
import type { EventoMontado, NomeDaLista, Registro, Valores } from './modelo';
import type { Semana } from './numeros';

export type Abertura = 'aberto' | 'em_conferencia';

export interface ApiDaMontagem {
  evento(slug: string): Promise<EventoMontado>;
  alterar(slug: string, valores: Valores): Promise<void>;
  lista(slug: string, lista: NomeDaLista): Promise<readonly Registro[]>;
  criar(slug: string, lista: NomeDaLista, valores: Valores): Promise<string>;
  mudar(slug: string, lista: NomeDaLista, id: string, valores: Valores): Promise<void>;
  tirar(slug: string, lista: NomeDaLista, id: string): Promise<void>;
  convidar(slug: string, convite: { readonly nome: string; readonly email: string; readonly papeis: readonly string[] }): Promise<void>;
  tirarDaEquipe(slug: string, id: string, convite: boolean): Promise<void>;
  abrir(slug: string): Promise<Abertura>;
  adiar(slug: string, valores: { readonly inicio: string; readonly fim: string; readonly motivo: string }): Promise<void>;
  avisar(slug: string, aviso: { readonly titulo: string; readonly corpo: string }): Promise<void>;
  semana(slug: string): Promise<Semana>;
}

export function apiDaMontagem(requisitar: Requisitor): ApiDaMontagem {
  const raiz = (slug: string, resto = '') => `/organizador/eventos/${encodeURIComponent(slug)}${resto}`;
  const pedir = async <Corpo>(metodo: 'GET' | 'POST', caminho: string, corpo?: unknown): Promise<Corpo> => {
    const { dados } = await requisitar<Corpo>(metodo, caminho, corpo === undefined ? {} : { corpo });
    if (dados === undefined) throw new Error('Resposta vazia do servidor.');
    return dados;
  };
  const enviar = async (metodo: 'POST' | 'PATCH' | 'DELETE', caminho: string, corpo?: unknown) => { await requisitar(metodo, caminho, corpo === undefined ? {} : { corpo }); };
  return {
    evento: async (slug) => (await pedir<{ evento: EventoMontado }>('GET', raiz(slug))).evento,
    alterar: (slug, valores) => enviar('PATCH', raiz(slug), valores),
    lista: async (slug, lista) => (lista === 'equipe' ? registrosDaEquipe(await pedir('GET', raiz(slug, '/equipe'))) : (await pedir<{ itens: Registro[] }>('GET', raiz(slug, `/${lista}`))).itens),
    criar: async (slug, lista, valores) => (await pedir<{ id: string }>('POST', raiz(slug, `/${lista}`), valores)).id,
    mudar: (slug, lista, id, valores) => enviar('PATCH', raiz(slug, `/${lista}/${id}`), valores),
    tirar: (slug, lista, id) => enviar('DELETE', raiz(slug, `/${lista}/${id}`)),
    convidar: (slug, convite) => enviar('POST', raiz(slug, '/convites'), convite),
    tirarDaEquipe: (slug, id, convite) => enviar('DELETE', convite ? `/organizador/convites/${id}` : raiz(slug, `/equipe/${id}`)),
    abrir: async (slug) => (await pedir<{ situacao: Abertura }>('POST', raiz(slug, '/abrir'))).situacao,
    adiar: (slug, valores) => enviar('POST', raiz(slug, '/adiar'), valores),
    avisar: (slug, aviso) => enviar('POST', raiz(slug, '/avisos'), aviso),
    semana: (slug) => pedir<Semana>('GET', raiz(slug, '/semana')),
  };
}
