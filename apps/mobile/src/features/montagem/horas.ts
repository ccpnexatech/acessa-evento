/** Horas em minutos desde a meia-noite, e a ida e volta para o que a API guarda. Regras puras. */
import { horaFalada } from '../../shared/evento/datas';

const MINUTOS_DO_DIA = 1440;
const MILISSEGUNDOS = 60_000;
const par = (numero: number): string => String(numero).padStart(2, '0');

/** 570 vira "09:30". */
export const horaGuardada = (minutos: number): string => `${par(Math.floor(minutos / 60) % 24)}:${par(minutos % 60)}`;
/** 570 vira "9h30". */
export const horaDe = (minutos: number): string => horaFalada(horaGuardada(minutos));
export const minutosDe = (hora: string | null | undefined, padrao: number): number => {
  const [horas, minutos] = (hora ?? '').split(':').map(Number);
  return horas === undefined || minutos === undefined || Number.isNaN(horas) ? padrao : horas * 60 + minutos;
};
/** Anda para frente ou para trás e dá a volta na meia-noite. */
export const andar = (minutos: number, passo: number): number => (minutos + passo + MINUTOS_DO_DIA) % MINUTOS_DO_DIA;

/** 90 vira "1h30"; 45 vira "45 min". */
export const duracaoFalada = (minutos: number): string => (minutos < 60 ? `${minutos} min` : `${Math.floor(minutos / 60)}h${minutos % 60 ? minutos % 60 : ''}`);

/** A hora do evento é a de Fortaleza, que não tem horário de verão. */
const meiaNoite = (inicio: string): number => Date.parse(`${inicio}T00:00:00-03:00`);

/** Em que dia do evento (0 é o primeiro) e em que minuto cai um instante. */
export function lugarNoEvento(instante: string, inicio: string): { dia: number; minuto: number } {
  const corridos = Math.round((Date.parse(instante) - meiaNoite(inicio)) / MILISSEGUNDOS);
  const dia = Math.floor(corridos / MINUTOS_DO_DIA);
  return { dia, minuto: corridos - dia * MINUTOS_DO_DIA };
}
export const instanteDo = (inicio: string, dia: number, minuto: number): string =>
  new Date(meiaNoite(inicio) + (dia * MINUTOS_DO_DIA + minuto) * MILISSEGUNDOS).toISOString();
