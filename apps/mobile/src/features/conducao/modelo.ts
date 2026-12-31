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
  readonly idadeMinima?: number | null; readonly menorComResponsavel?: boolean; readonly horasCertificado?: number | null;
}
export interface PessoaDoEvento {
  readonly id: string; readonly nome: string; readonly tipo: string; readonly valorCentavos: number;
  readonly compradoEm: string; readonly entrou: boolean; readonly devolvido: boolean;
}
export interface Semana {
  readonly dias: readonly { readonly dia: string; readonly novos: number }[];
  readonly recursos: readonly { readonly recurso: string; readonly quantidade: number | null }[];
  readonly opinioes: readonly { readonly nota: number; readonly texto: string | null }[];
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

export const ABAS = [{ valor: 'abertos', rotulo: 'Abertos' }, { valor: 'rascunhos', rotulo: 'Rascunhos' }, { valor: 'foram', rotulo: 'Já foram' }] as const;
export type Aba = (typeof ABAS)[number]['valor'];

export const abaDo = (evento: MeuEvento, hoje: string): Aba =>
  ({ rascunho: 'rascunhos', conferencia: 'rascunhos', aberto: 'abertos', fechado: 'abertos', foi: 'foram', cancelado: 'foram' } as const)[momentoDo(evento, hoje)];

export const quantasPessoas = (total: number): string => (total === 0 ? 'Ninguém confirmou ainda' : total === 1 ? '1 pessoa vai' : `${total} pessoas vão`);
export const quantasCabem = (confirmados: number, vagas: number): string => (vagas <= confirmados ? 'Lotou' : `Cabem mais ${vagas - confirmados}`);

/** Uma frase sobre a semana, com o que dá para fazer. Sem previsão quando ainda há pouco para dizer. */
export function fraseDaSemana(dias: Semana['dias'], livres: number): string {
  const novos = dias.reduce((total, { novos: doDia }) => total + doDia, 0);
  if (livres <= 0) return 'Lotou. Quem desistir abre vaga para a lista de espera.';
  if (!novos) return 'Ninguém novo nesta semana. Que tal compartilhar o evento?';
  const semanas = Math.ceil(livres / novos);
  return semanas <= 4 ? `Neste ritmo, lota em ${semanas === 1 ? 'uma semana' : `${semanas} semanas`}.` : `${novos === 1 ? '1 pessoa nova' : `${novos} pessoas novas`} nesta semana.`;
}

export const diaDaSemana = (dia: string): string => new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${dia}T12:00:00Z`)).replace('.', '');

export const podeConduzir = (evento: Pick<MeuEvento, 'papeis'>): boolean => evento.papeis.some((papel) => papel === 'dono' || papel === 'admin');
