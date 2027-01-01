/** Hoje em três momentos: como chegar, o código para entrar e o que está acontecendo (ADR 0058). Regras puras. */
import { horaFalada, diaPorExtenso, periodoFalado } from '../../shared/evento/datas';
import type { Ingresso } from './modelo';

export type Momento = 'chegar' | 'entrar' | 'agora';

export const MOMENTOS: readonly { valor: Momento; rotulo: string }[] = [
  { valor: 'chegar', rotulo: 'Chegar lá' }, { valor: 'entrar', rotulo: 'Entrar' }, { valor: 'agora', rotulo: 'Agora' },
];

const horaDeFortaleza = (agora: Date): string => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Fortaleza', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(agora);

/** Quem já entrou vê o que acontece agora; perto da hora, o código; antes disso, o caminho. */
export function momentoInicial({ evento, checkin }: Pick<Ingresso, 'evento' | 'checkin'>, hoje: string, agora: Date): Momento {
  if (evento.inicio > hoje) return 'chegar';
  if (checkin) return 'agora';
  const [horas = 0] = (evento.abre ?? '00:00').split(':').map(Number);
  const [atual = 0] = horaDeFortaleza(agora).split(':').map(Number);
  return atual >= horas - 1 ? 'entrar' : 'chegar';
}

/** "Abre às 8h"; sem hora informada, o dia ocupa o lugar. */
export const tituloDaChegada = ({ abre, inicio }: Ingresso['evento'], hoje: string): string => {
  if (abre) return `Abre às ${horaFalada(abre)}`;
  return inicio <= hoje ? 'É hoje' : diaPorExtenso(inicio, hoje);
};

/** "Hoje, até as 18h", "Domingo, 24 de janeiro", "De 1 a 3 de julho". */
export function diaDaChegada({ inicio, fim, fecha }: Ingresso['evento'], hoje: string): string {
  if (inicio <= hoje) return fecha ? `Hoje, até as ${horaFalada(fecha)}` : 'Hoje';
  return inicio === fim ? diaPorExtenso(inicio, hoje) : periodoFalado(inicio, fim, hoje);
}
