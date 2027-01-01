/** O evento visto por quem conduz: situação, vagas e o que falta. Regras puras (feature 13). */
import type { SituacaoDoEvento } from '../../shared/evento/bilhete';

export interface MeuEvento {
  readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string;
  readonly publicado: boolean; readonly demonstracao: boolean; readonly papeis: readonly string[];
  readonly tipo?: string; readonly arte?: string | null; readonly situacao?: SituacaoDoEvento; readonly emConferencia?: boolean;
  readonly confirmados?: number; readonly vagas?: number;
}
export interface EventoConduzido extends MeuEvento {
  readonly local: string; readonly descricao: string | null; readonly inscricoesAbertas: boolean; readonly recursosOferecidos: readonly string[];
  readonly abre?: string | null; readonly fecha?: string | null;
  readonly idadeMinima?: number | null; readonly menorComResponsavel?: boolean; readonly horasCertificado?: number | null;
}
export interface PessoaDoEvento {
  readonly id: string; readonly nome: string; readonly tipo: string; readonly valorCentavos: number;
  readonly compradoEm: string; readonly entrou: boolean; readonly devolvido: boolean;
}

export type Momento = 'rascunho' | 'conferencia' | 'aberto' | 'fechado' | 'foi' | 'cancelado';

export function momentoDo(evento: Pick<MeuEvento, 'publicado' | 'fim' | 'situacao' | 'emConferencia'>, hoje: string): Momento {
  if (evento.situacao === 'cancelado') return 'cancelado';
  if (evento.publicado) return evento.fim < hoje ? 'foi' : 'aberto';
  return evento.emConferencia ? 'conferencia' : 'rascunho';
}

export const NOME_DO_MOMENTO: Readonly<Record<Momento, string>> = {
  rascunho: 'Rascunho: só você vê', conferencia: 'Estamos conferindo', aberto: 'Inscrições abertas', fechado: 'Inscrições fechadas', foi: 'Já foi', cancelado: 'Cancelado',
};

export const NOME_CURTO_DO_MOMENTO: Readonly<Record<Momento, string>> = {
  rascunho: 'Só você vê', conferencia: 'Em conferência', aberto: 'Aberto', fechado: 'Fechado', foi: 'Já foi', cancelado: 'Cancelado',
};
export const quantosIngressos = (total: number): string => (total === 1 ? '1 ingresso' : `${total} ingressos`);

export const ABAS = [{ valor: 'abertos', rotulo: 'Abertos' }, { valor: 'rascunhos', rotulo: 'Rascunhos' }, { valor: 'foram', rotulo: 'Já foram' }] as const;
export type Aba = (typeof ABAS)[number]['valor'];

export const abaDo = (evento: MeuEvento, hoje: string): Aba =>
  ({ rascunho: 'rascunhos', conferencia: 'rascunhos', aberto: 'abertos', fechado: 'abertos', foi: 'foram', cancelado: 'foram' } as const)[momentoDo(evento, hoje)];

export const quantasPessoas = (total: number): string => (total === 0 ? 'Ninguém confirmou ainda' : total === 1 ? '1 pessoa vai' : `${total} pessoas vão`);
export const quantasCabem = (confirmados: number, vagas: number): string => (vagas <= confirmados ? 'Lotou' : `Cabem mais ${(vagas - confirmados).toLocaleString('pt-BR')}`);

export const podeConduzir = (evento: Pick<MeuEvento, 'papeis'>): boolean => evento.papeis.some((papel) => papel === 'dono' || papel === 'admin');
