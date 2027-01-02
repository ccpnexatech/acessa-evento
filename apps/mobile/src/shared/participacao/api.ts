/** O que a pessoa faz com um evento além de se inscrever: salvar, esperar vaga, desistir, denunciar, opinar e ler avisos (feature 12). */
import type { Requisitor } from '../api/cliente';
import { depoisDeSalvar, salvarEmOrdem } from './salvando';

export interface Relacao {
  readonly salvo: boolean;
  /** Posição zero: abriu uma vaga e ela é da pessoa até `chamadaAte`. */
  readonly espera: { readonly posicao: number; readonly chamadaAte: string | null } | null;
  readonly foi: boolean;
  readonly opiniao: { readonly nota: number; readonly texto: string | null } | null;
  readonly ingresso: { readonly id: string; readonly desistirAte: string | null; readonly valorCentavos: number; readonly certificado: boolean } | null;
}

export interface AvisoMeu {
  readonly id: string;
  readonly titulo: string;
  readonly corpo: string;
  readonly urgente: boolean;
  readonly publicadoEm: string;
  readonly lido: boolean;
  readonly evento: { readonly slug: string; readonly nome: string; readonly arte?: string | null; readonly tipo?: string };
}

export type MotivoDaDenuncia = 'nao_existe' | 'acessibilidade_falsa' | 'ofensivo' | 'preco_errado' | 'outro';

export interface ApiParticipacao {
  relacao(slug: string): Promise<Relacao>;
  salvos(): Promise<string[]>;
  salvar(slug: string, salvo: boolean): Promise<void>;
  esperar(slug: string, entrar: boolean): Promise<void>;
  desistir(ingressoId: string): Promise<number>;
  denunciar(slug: string, motivo: MotivoDaDenuncia, detalhe: string): Promise<void>;
  opinar(slug: string, nota: number, texto: string): Promise<void>;
  avisos(): Promise<AvisoMeu[]>;
  marcarLidos(ids: readonly string[]): Promise<void>;
}

const SEM_RELACAO: Relacao = { salvo: false, espera: null, foi: false, opiniao: null, ingresso: null };

export function apiParticipacao(requisitar: Requisitor): ApiParticipacao {
  const evento = (slug: string, resto: string) => `/eventos/${encodeURIComponent(slug)}/${resto}`;
  const enviar = async (metodo: 'POST' | 'PUT' | 'DELETE', caminho: string, corpo?: unknown) => { await requisitar(metodo, caminho, corpo === undefined ? {} : { corpo }); };
  const comTexto = (texto: string) => (texto.trim() ? texto.trim() : undefined);
  return {
    relacao: async (slug) => (await depoisDeSalvar(() => requisitar<Relacao>('GET', evento(slug, 'eu')))).dados ?? SEM_RELACAO,
    salvos: async () => (await depoisDeSalvar(() => requisitar<{ salvos: string[] }>('GET', '/salvos'))).dados?.salvos ?? [],
    salvar: (slug, salvo) => salvarEmOrdem(() => enviar(salvo ? 'PUT' : 'DELETE', evento(slug, 'salvo'))),
    esperar: (slug, entrar) => enviar(entrar ? 'PUT' : 'DELETE', evento(slug, 'espera')),
    desistir: async (id) => (await requisitar<{ devolvidoCentavos: number }>('POST', `/ingressos/${encodeURIComponent(id)}/desistir`)).dados?.devolvidoCentavos ?? 0,
    denunciar: (slug, motivo, detalhe) => enviar('POST', evento(slug, 'denuncias'), { motivo, detalhe: comTexto(detalhe) }),
    opinar: (slug, nota, texto) => enviar('PUT', evento(slug, 'opiniao'), { nota, texto: comTexto(texto) }),
    avisos: async () => (await requisitar<{ avisos: AvisoMeu[] }>('GET', '/avisos')).dados?.avisos ?? [],
    marcarLidos: (ids) => enviar('POST', '/avisos/lidos', { ids }),
  };
}
