/** Chamadas da área do organizador, do portal do expositor e das credenciais (docs/api.md). */
import type { Requisitor } from '../../shared/api/cliente';
import type { AvisoDoEvento, EstandeDoMapa, Hoje, Inicio, MinhaCredencial, Participacao, Portal } from './modelo';

export interface ApiAreas {
  inicio(): Promise<Inicio>;
  participacoes(): Promise<Participacao[]>;
  credenciais(): Promise<MinhaCredencial[]>;
  aceitarConvite(id: string): Promise<void>;
  hoje(slug: string): Promise<Hoje>;
  avisos(slug: string): Promise<AvisoDoEvento[]>;
  portal(id: string): Promise<Portal>;
  mapa(slug: string): Promise<EstandeDoMapa[]>;
  reservar(id: string, estandeId: string): Promise<void>;
  liberar(id: string, estandeId: string): Promise<void>;
  assinar(contratoId: string): Promise<void>;
  emitirCredencial(id: string, pessoaId: string): Promise<void>;
}

export function apiAreas(requisitar: Requisitor): ApiAreas {
  const ler = async <T>(caminho: string): Promise<T> => (await requisitar<T>('GET', caminho)).dados as T;
  const enviar = async (metodo: 'POST' | 'PUT' | 'DELETE', caminho: string, corpo?: unknown): Promise<void> => {
    await requisitar(metodo, caminho, corpo === undefined ? {} : { corpo });
  };
  const codificar = encodeURIComponent;
  return {
    inicio: () => ler<Inicio>('/organizador/inicio'),
    participacoes: async () => (await ler<{ participacoes: Participacao[] }>('/portal')).participacoes,
    credenciais: async () => (await ler<{ credenciais: MinhaCredencial[] }>('/credenciais')).credenciais,
    aceitarConvite: (id) => enviar('POST', `/convites/${codificar(id)}/aceitar`),
    hoje: (slug) => ler<Hoje>(`/organizador/eventos/${codificar(slug)}/hoje`),
    avisos: async (slug) => (await ler<{ avisos: AvisoDoEvento[] }>(`/eventos/${codificar(slug)}/avisos`)).avisos,
    portal: (id) => ler<Portal>(`/portal/${codificar(id)}`),
    mapa: async (slug) => (await ler<{ estandes: EstandeDoMapa[] }>(`/eventos/${codificar(slug)}/expositores`)).estandes,
    reservar: (id, estandeId) => enviar('PUT', `/portal/${codificar(id)}/estandes/${codificar(estandeId)}`),
    liberar: (id, estandeId) => enviar('DELETE', `/portal/${codificar(id)}/estandes/${codificar(estandeId)}`),
    assinar: (contratoId) => enviar('POST', `/contratos/${codificar(contratoId)}/assinar`, {}),
    emitirCredencial: (id, pessoaId) => enviar('POST', `/portal/${codificar(id)}/credenciais`, { pessoaId }),
  };
}

