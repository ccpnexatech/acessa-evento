/** "Começa hoje", "Falta um dia", "Faltam cinco meses": o tempo até o evento, por extenso (ADR 0058). */
import { diasEntre } from './datas';

const NUMEROS = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
const contar = (total: number, um: string, varios: string): string =>
  total === 1 ? `Falta um ${um}` : `Faltam ${NUMEROS[total] ?? total} ${varios}`;

export function quantoFalta({ inicio, fim }: { readonly inicio: string; readonly fim: string }, hoje: string): string {
  const dias = diasEntre(hoje, inicio);
  if (fim < hoje) return 'Já aconteceu';
  if (dias < 0) return 'Está acontecendo';
  if (dias === 0) return 'Começa hoje';
  if (dias === 1) return 'Começa amanhã';
  return dias < 60 ? contar(dias, 'dia', 'dias') : contar(Math.round(dias / 30), 'mês', 'meses');
}
