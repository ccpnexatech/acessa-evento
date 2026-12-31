/** O que o ingresso desenhado mostra de um evento: canhoto com o dia, arte e o aviso quando algo mudou (ADR 0056). */
import type { PropsBilhete } from '@acessa-evento/ui';
import { periodo, periodoCurto } from '../formato';

export type SituacaoDoEvento = 'confirmado' | 'adiado' | 'cancelado';

export interface EventoDesenhavel {
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly arte?: string | null;
  readonly tipo?: string;
  readonly situacao?: SituacaoDoEvento;
}

export const hojeEmFortaleza = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date());

const mes = (data: string): string => new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' }).format(new Date(`${data}T12:00:00Z`)).replace('.', '');

/** "24" e "de jan"; no dia, "hoje" e até quando vai. */
export function canhotoDoEvento({ inicio, fim }: Pick<EventoDesenhavel, 'inicio' | 'fim'>, hoje: string): { canhoto: string; detalhe: string } {
  if (inicio <= hoje && hoje <= fim) return { canhoto: 'hoje', detalhe: fim > hoje ? `até ${periodoCurto(fim, fim)}` : '' };
  return { canhoto: String(Number(inicio.slice(8, 10))), detalhe: `de ${mes(inicio)}` };
}

/** O lugar cabe em duas linhas curtas: fica só o primeiro trecho do endereço. */
const lugarCurto = (local: string): string => local.split(',')[0]?.trim() ?? local;

export const bilheteDoEvento = (evento: EventoDesenhavel, hoje: string = hojeEmFortaleza()): PropsBilhete => ({
  nome: evento.nome, onde: lugarCurto(evento.local), arte: evento.arte, tipo: evento.tipo, ...canhotoDoEvento(evento, hoje),
});

export const fraseDoEvento = (evento: EventoDesenhavel): string => `${evento.nome}, ${periodo(evento.inicio, evento.fim)}, ${evento.local}`;

export const avisoDaSituacao = (situacao: SituacaoDoEvento | undefined): string | null =>
  ({ confirmado: null, adiado: 'Mudou de dia', cancelado: 'Foi cancelado' })[situacao ?? 'confirmado'];
