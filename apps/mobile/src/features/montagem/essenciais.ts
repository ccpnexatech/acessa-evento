/** As quatro coisas sem as quais o evento não abre, e o que já foi decidido em cada uma. Regras puras. */
import { diasEntre, diaPorExtenso, diaEMes } from '../../shared/evento/datas';
import { horaDe, minutosDe } from './horas';
import { entradaEscrita } from './ingresso';
import type { EventoMontado, TipoDeIngresso } from './modelo';
import { nomesEmLista } from './programa';

export const ABRE_AS = 540;
export const FECHA_AS = 1080;
export type Essencial = 'dia' | 'lugar' | 'ingresso' | 'recursos';

export const RECURSOS = [['libras', 'Intérprete de Libras'], ['audiodescricao', 'Audiodescrição'], ['legenda', 'Legenda'], ['acesso_sem_degraus', 'Entrada sem degraus'],
  ['banheiro_acessivel', 'Banheiro acessível'], ['lugar_calmo', 'Lugar calmo']] as const;
export const nomesDosRecursos = (recursos: readonly string[]): string[] => RECURSOS.filter(([valor]) => recursos.includes(valor)).map(([, nome]) => nome);

/** "Domingo, 24 de janeiro"; "24 e 25 de janeiro"; "30 de janeiro a 2 de fevereiro". */
export function diasEscritos(inicio: string, fim: string, hoje: string): string {
  if (inicio === fim) return diaPorExtenso(inicio, hoje);
  const primeiro = inicio.slice(0, 7) === fim.slice(0, 7) ? String(Number(inicio.slice(8))) : diaEMes(inicio, fim);
  return `${primeiro}${diasEntre(inicio, fim) === 1 ? ' e ' : ' a '}${diaEMes(fim, hoje)}`;
}

export function horarioEscrito(abre: number, fecha: number): string {
  return `${horaDe(abre)} às ${horaDe(fecha)}${fecha <= abre ? ' do dia seguinte' : ''}`;
}
export const horasDoEvento = ({ abre, fecha }: Pick<EventoMontado, 'abre' | 'fecha'>) => ({ abre: minutosDe(abre, ABRE_AS), fecha: minutosDe(fecha, FECHA_AS) });
export const quandoDoEvento = (evento: EventoMontado, hoje: string): string => {
  const { abre, fecha } = horasDoEvento(evento);
  return evento.semDia ? '' : `${diasEscritos(evento.inicio, evento.fim, hoje)}, ${horarioEscrito(abre, fecha)}`;
};
export const quantosDias = ({ semDia, inicio, fim }: Pick<EventoMontado, 'semDia' | 'inicio' | 'fim'>): number => (semDia ? 1 : diasEntre(inicio, fim) + 1);

export interface LinhaEssencial { readonly id: Essencial; readonly nome: string; readonly valor: string }

export function essenciaisDo(evento: EventoMontado, tipos: readonly TipoDeIngresso[], hoje: string): LinhaEssencial[] {
  const recursos = nomesDosRecursos(evento.recursosOferecidos);
  return [
    { id: 'dia', nome: 'Dia e hora', valor: quandoDoEvento(evento, hoje) },
    { id: 'lugar', nome: 'Lugar', valor: evento.semLugar ? '' : evento.local },
    { id: 'ingresso', nome: 'Ingressos', valor: entradaEscrita(tipos) },
    { id: 'recursos', nome: 'Para todo mundo participar', valor: recursos.length ? recursos.join(', ') : evento.ajustes.includes('recursos.visto=sim') ? 'Nada marcado ainda' : '' },
  ];
}

export function recadoDoQueFalta(faltam: readonly LinhaEssencial[]): string {
  return faltam.length > 2 ? `Ainda faltam ${faltam.length} itens da lista.` : `Falta: ${nomesEmLista(faltam.map(({ nome }) => nome.toLowerCase()))}.`;
}
