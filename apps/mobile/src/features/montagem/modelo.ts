/** O evento que está sendo montado e as listas dele. Só tipos. */
import type { SituacaoDoEvento } from '../../shared/evento/bilhete';

export interface EventoMontado {
  readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly local: string;
  readonly papeis: readonly string[]; readonly publicado: boolean; readonly demonstracao: boolean;
  readonly tipo?: string; readonly arte?: string | null; readonly situacao?: SituacaoDoEvento; readonly emConferencia?: boolean;
  readonly capaUrl?: string | null; readonly capaDescricao?: string | null;
  readonly confirmados?: number; readonly vagas?: number;
  readonly abre?: string | null; readonly fecha?: string | null; readonly endereco?: string | null; readonly transmissao?: string | null;
  readonly semDia: boolean; readonly semLugar: boolean;
  readonly recursosOferecidos: readonly string[]; readonly pecas: readonly string[]; readonly ajustes: readonly string[];
  readonly horasCertificado?: number | null;
}

export interface Sala { readonly id: string; readonly nome: string; readonly local: string | null; readonly acessibilidade: string | null; readonly capacidade: number | null }
export interface Palestrante { readonly id: string; readonly nome: string; readonly cargo: string | null; readonly situacao: 'pronto' | 'convite_enviado' | 'falta_convidar' }
export interface Atividade { readonly id: string; readonly titulo: string; readonly inicio: string; readonly fim: string; readonly salaId: string | null; readonly recursos: readonly string[]; readonly quemFala: readonly string[] }
export interface TipoDeIngresso { readonly id: string; readonly nome: string; readonly precoCentavos: number; readonly vagas: number; readonly modalidade: string; readonly ocupadas: number }

/** Um item de qualquer peça do jeito que a folha pergunta: até três textos e uma escolha. */
export interface ItemDaPeca { readonly id: string; readonly textos: readonly string[]; readonly escolha: string }

/** O que a API guarda de um cadastro, ainda sem forma. */
export type Registro = Readonly<Record<string, unknown>> & { readonly id: string };
export type Valores = Readonly<Record<string, unknown>>;

export const LISTAS = ['atividades', 'salas', 'palestrantes', 'tipos-ingresso', 'itens-da-peca', 'patrocinadores', 'percursos', 'retiradas', 'equipe'] as const;
export type NomeDaLista = (typeof LISTAS)[number];
export type Listas = Readonly<Record<NomeDaLista, readonly Registro[]>>;
export const LISTAS_VAZIAS = Object.fromEntries(LISTAS.map((nome) => [nome, []])) as unknown as Listas;
