/** "agora", "20 min", "2 h", "qua", "12 de jan": curto, para o canto de uma linha. */
import { diaDaSemana, mesCurto, numeroDoDia } from './datas';

export function haQuantoTempo(iso: string, agora: number): string {
  const minutos = Math.floor((agora - Date.parse(iso)) / 60_000);
  if (minutos < 5) return 'agora';
  if (minutos < 60) return `${minutos} min`;
  if (minutos < 24 * 60) return `${Math.floor(minutos / 60)} h`;
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date(iso));
  return minutos < 7 * 24 * 60 ? diaDaSemana(dia).slice(0, 3) : `${numeroDoDia(dia)} de ${mesCurto(dia)}`;
}
