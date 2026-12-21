/** O que os casos de uso do controle de acesso leem e devolvem. */
import type { Categoria } from '../../cadastros/domain/catalogo.ts';

export interface EventoAcessos {
  readonly id: string; readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string;
  readonly papeis: readonly string[];
}
export interface CredencialLista {
  readonly id: string; readonly ingressoId: string | null; readonly nome: string; readonly categoria: Categoria;
  readonly tipo: string | null; readonly recursos: readonly string[]; readonly revogada: boolean;
  readonly entrada: { readonly em: string; readonly portao: string } | null;
}
export interface ZonaLeitor { readonly id: string; readonly nome: string; readonly aberta: boolean }
export interface PontoLeitor { readonly id: string; readonly nome: string; readonly zonaId: string | null; readonly tipo: string; readonly modo: string }
export interface MeiaLeitor { readonly id: string; readonly credencialId: string; readonly motivo: string; readonly resultado: string | null }
export interface PontoHoje extends PontoLeitor {
  readonly zona: string | null; readonly ativo: boolean; readonly ultimaSincEm: string | null;
  readonly entradas: number; readonly credenciais: number; readonly saidas: number; readonly negadas: number; readonly ultimaLeituraEm: string | null;
}
export interface MinhaCredencial {
  readonly id: string; readonly ingressoId: string | null; readonly categoria: Categoria; readonly revogada: boolean;
  readonly evento: { readonly id: string; readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly local: string };
  readonly parceiro: string | null;
}
export interface AvisoRecebido { readonly id: string; readonly titulo: string; readonly corpo: string; readonly urgente: boolean; readonly publicadoEm: string }
