/** O alto da página do evento: quando é, numa frase grande e outra pequena (ADR 0058). */
import { diaEMes, diaDaSemana, diaPorExtenso, diasEntre, horaFalada, periodoFalado } from '../../shared/evento/datas';
import type { EventoDesenhavel } from '../../shared/evento/bilhete';

type Datas = Pick<EventoDesenhavel, 'inicio' | 'fim' | 'abre' | 'fecha'>;
const POR_EXTENSO = ['', 'Um dia', 'Dois dias', 'Três dias', 'Quatro dias', 'Cinco dias', 'Seis dias', 'Sete dias'];

/** "Hoje, das 15h às 21h", "Domingo, 31 de janeiro, às 6h", "De 1 a 3 de julho, às 8h". */
export function quandoE({ inicio, fim, abre, fecha }: Datas, hoje: string): string {
  const aconteceHoje = inicio <= hoje && hoje <= fim;
  if (aconteceHoje && abre && fecha) return `Hoje, das ${horaFalada(abre)} às ${horaFalada(fecha)}`;
  const dia = aconteceHoje ? 'Hoje' : inicio === fim ? diaPorExtenso(inicio, hoje) : periodoFalado(inicio, fim, hoje);
  return abre ? `${dia}, às ${horaFalada(abre)}` : dia;
}

/** "Até sábado, 23 de janeiro", "Termina por volta das 9h", "Três dias de encontro"; nula quando não há o que dizer. */
export function ateQuando({ inicio, fim, fecha }: Datas, hoje: string): string | null {
  if (fim < hoje) return 'Este evento já aconteceu';
  if (inicio === fim) return fecha && inicio > hoje ? `Termina por volta das ${horaFalada(fecha)}` : null;
  if (inicio <= hoje) return fim === hoje ? 'Último dia' : `Até ${diaDaSemana(fim)}, ${diaEMes(fim, hoje)}`;
  const dias = diasEntre(inicio, fim) + 1;
  return `${POR_EXTENSO[dias] ?? `${dias} dias`} de evento`;
}
