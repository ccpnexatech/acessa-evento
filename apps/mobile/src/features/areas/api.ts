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
  const s = encodeURIComponent;
  return {
    inicio: () => ler<Inicio>('/organizador/inicio'),
    participacoes: async () => (await ler<{ participacoes: Participacao[] }>('/portal')).participacoes,
    credenciais: async () => (await ler<{ credenciais: MinhaCredencial[] }>('/credenciais')).credenciais,
    aceitarConvite: (id) => enviar('POST', `/convites/${s(id)}/aceitar`),
    hoje: (slug) => ler<Hoje>(`/organizador/eventos/${s(slug)}/hoje`),
    avisos: async (slug) => (await ler<{ avisos: AvisoDoEvento[] }>(`/eventos/${s(slug)}/avisos`)).avisos,
    portal: (id) => ler<Portal>(`/portal/${s(id)}`),
    mapa: async (slug) => (await ler<{ estandes: EstandeDoMapa[] }>(`/eventos/${s(slug)}/expositores`)).estandes,
    reservar: (id, estandeId) => enviar('PUT', `/portal/${s(id)}/estandes/${s(estandeId)}`),
    liberar: (id, estandeId) => enviar('DELETE', `/portal/${s(id)}/estandes/${s(estandeId)}`),
    assinar: (contratoId) => enviar('POST', `/contratos/${s(contratoId)}/assinar`, {}),
    emitirCredencial: (id, pessoaId) => enviar('POST', `/portal/${s(id)}/credenciais`, { pessoaId }),
  };
}

