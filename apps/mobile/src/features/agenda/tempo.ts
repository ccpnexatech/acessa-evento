/** Datas e horas da agenda sempre no fuso do evento, não no do aparelho. Regras puras. */
import { horaFalada } from '../../shared/evento/datas';
import type { Atividade } from './modelo';

const formatador = (fuso: string, opcoes: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, ...opcoes });

/** Data local do evento (AAAA-MM-DD) de um instante, no fuso do evento. */
export function diaLocal(instante: string, fuso: string): string {
  const partes = formatador(fuso, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(instante));
  const valorDe = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value ?? '';
  return `${valorDe('year')}-${valorDe('month')}-${valorDe('day')}`;
}

export function hora(instante: string, fuso: string): string {
  return formatador(fuso, { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(instante));
}

export interface Dia {
  readonly id: string;
  /** Ex.: "Qua" */
  readonly semana: string;
  /** Ex.: "1 jul" */
  readonly data: string;
  /** Ex.: "quarta-feira, 1 de julho", para o leitor de tela. */
  readonly extenso: string;
}

export function dias(atividades: readonly Atividade[], fuso: string): Dia[] {
  const ids = [...new Set(atividades.map((atividade) => diaLocal(atividade.inicio, fuso)))].sort();
  return ids.map((id) => {
    const meioDia = new Date(`${id}T12:00:00Z`);
    const semana = formatador('UTC', { weekday: 'short' }).format(meioDia).replace('.', '');
    const data = formatador('UTC', { day: 'numeric', month: 'short' }).format(meioDia).replace('.', '').replace(' de ', ' ');
    return {
      id,
      semana: semana.charAt(0).toUpperCase() + semana.slice(1),
      data,
      extenso: formatador('UTC', { weekday: 'long', day: 'numeric', month: 'long' }).format(meioDia),
    };
  });
}

/** Dia que a agenda abre: hoje ou, se hoje não tem nada, o próximo com programação; depois do fim, o primeiro dia. */
export function diaInicial(lista: readonly Dia[], agora: Date, fuso: string): string | null {
  const hoje = diaLocal(agora.toISOString(), fuso);
  return lista.find((dia) => dia.id >= hoje)?.id ?? lista[0]?.id ?? null;
}

/** Duração escrita como no design: "45 min", "2 h", "1 h 30". */
export function duracao(inicio: string, fim: string): string {
  const minutos = Math.max(0, Math.round((Date.parse(fim) - Date.parse(inicio)) / 60000));
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (!horas) return `${resto} min`;
  return resto ? `${horas} h ${String(resto).padStart(2, '0')}` : `${horas} h`;
}

/** A sessão está acontecendo neste instante. */
export function acontecendoAgora(atividade: Pick<Atividade, 'inicio' | 'fim'>, agora: Date): boolean {
  const instante = agora.getTime();
  return Date.parse(atividade.inicio) <= instante && instante < Date.parse(atividade.fim);
}

/** "15h", "15h30", no fuso do evento. */
export const horaCheia = (instante: string, fuso: string): string => horaFalada(hora(instante, fuso));
