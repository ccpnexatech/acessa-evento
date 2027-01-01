/** O que o ingresso desenhado mostra de um evento: canhoto com o dia, arte e o aviso quando algo mudou (ADR 0056). */
import type { PropsBilhete } from '@acessa-evento/ui';
import { periodo } from '../formato';
import { diaDaSemana, horaFalada, mesCurto, numeroDoDia } from './datas';

export type SituacaoDoEvento = 'confirmado' | 'adiado' | 'cancelado';

export interface EventoDesenhavel {
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly arte?: string | null;
  readonly tipo?: string;
  readonly situacao?: SituacaoDoEvento;
  /** "19:00". Ausentes numa API antiga. */
  readonly abre?: string | null;
  readonly fecha?: string | null;
}

export const hojeEmFortaleza = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date());

/** "24 de jan"; com mais de um dia, "1 a 3 de jul". */
export function diasCurtos(inicio: string, fim: string): string {
  const ultimo = `${numeroDoDia(fim)} de ${mesCurto(fim)}`;
  if (inicio === fim) return ultimo;
  return inicio.slice(0, 7) === fim.slice(0, 7) ? `${numeroDoDia(inicio)} a ${ultimo}` : `${numeroDoDia(inicio)} de ${mesCurto(inicio)}`;
}

/** Grande, a hora; embaixo, até quando vai ou que dia é. Sem hora, o dia sobe: "24" e "de jan". */
export function canhotoDoEvento({ inicio, fim, abre, fecha }: Pick<EventoDesenhavel, 'inicio' | 'fim' | 'abre' | 'fecha'>, hoje: string): { canhoto: string; detalhe: string } {
  const aconteceHoje = inicio <= hoje && hoje <= fim;
  if (aconteceHoje) return { canhoto: abre ? horaFalada(abre) : 'hoje', detalhe: fim > hoje ? `até ${diaDaSemana(fim)}` : fecha ? `até ${horaFalada(fecha)}` : '' };
  return abre ? { canhoto: horaFalada(abre), detalhe: diasCurtos(inicio, fim) } : { canhoto: numeroDoDia(inicio), detalhe: `de ${mesCurto(inicio)}` };
}

/** O lugar cabe em duas linhas curtas: fica só o primeiro trecho do endereço. */
const lugarCurto = (local: string): string => local.split(',')[0]?.trim() ?? local;

export const bilheteDoEvento = (evento: EventoDesenhavel, hoje: string = hojeEmFortaleza()): PropsBilhete => ({
  nome: evento.nome, onde: lugarCurto(evento.local), arte: evento.arte, tipo: evento.tipo, ...canhotoDoEvento(evento, hoje),
});

export const fraseDoEvento = (evento: EventoDesenhavel): string => `${evento.nome}, ${periodo(evento.inicio, evento.fim)}, ${evento.local}`;

export const avisoDaSituacao = (situacao: SituacaoDoEvento | undefined): string | null =>
  ({ confirmado: null, adiado: 'Mudou de dia', cancelado: 'Foi cancelado' })[situacao ?? 'confirmado'];
