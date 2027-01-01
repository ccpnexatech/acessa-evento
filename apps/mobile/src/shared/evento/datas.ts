/** Dias e horas de um evento do jeito que a tela escreve: "19h", "Domingo, 24 de janeiro", "até sexta" (ADR 0058). */
const data = (dia: string): Date => new Date(`${dia}T12:00:00Z`);
const escrever = (dia: string, formato: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...formato }).format(data(dia));
const maiuscula = (texto: string): string => texto.charAt(0).toUpperCase() + texto.slice(1);

/** "19:00" vira "19h"; "17:30" vira "17h30". */
export function horaFalada(hora: string): string {
  const [horas = '', minutos = '00'] = hora.split(':');
  return `${Number(horas)}h${minutos === '00' ? '' : minutos}`;
}

/** "9h", "9h30", "09:30" ou "9" viram "09:30"; hora que não existe dá nulo. */
export function horaLida(texto: string): string | null {
  const partes = /^(\d{1,2})(?:\s*[h:]\s*(\d{2})?)?$/i.exec(texto.trim());
  const [horas, minutos] = [Number(partes?.[1]), Number(partes?.[2] ?? 0)];
  return partes && horas < 24 && minutos < 60 ? `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}` : null;
}

export const mesCurto = (dia: string): string => escrever(dia, { month: 'short' }).replace('.', '');
export const numeroDoDia = (dia: string): string => String(Number(dia.slice(8, 10)));
/** "sexta", "sábado". */
export const diaDaSemana = (dia: string): string => (escrever(dia, { weekday: 'long' }).split('-')[0] ?? '');
const numeroEscrito = (dia: string): string => (numeroDoDia(dia) === '1' ? '1º' : numeroDoDia(dia));
const deOutroAno = (dia: string, hoje: string): string => (dia.slice(0, 4) === hoje.slice(0, 4) ? '' : ` de ${dia.slice(0, 4)}`);

/** "Domingo, 24 de janeiro"; o ano só aparece quando não é este. */
export const diaPorExtenso = (dia: string, hoje: string): string =>
  `${maiuscula(diaDaSemana(dia))}, ${numeroEscrito(dia)} de ${escrever(dia, { month: 'long' })}${deOutroAno(dia, hoje)}`;

/** "24 de janeiro", no meio de uma frase. */
export const diaEMes = (dia: string, hoje: string): string => `${numeroEscrito(dia)} de ${escrever(dia, { month: 'long' })}${deOutroAno(dia, hoje)}`;

/** "De 20 a 22 de janeiro", "De 30 de julho a 2 de agosto". */
export function periodoFalado(inicio: string, fim: string, hoje: string): string {
  const mesmoMes = inicio.slice(0, 7) === fim.slice(0, 7);
  return `De ${mesmoMes ? numeroEscrito(inicio) : diaEMes(inicio, fim)} a ${diaEMes(fim, hoje)}`;
}

/** Dias inteiros entre duas datas de calendário. */
export const diasEntre = (inicio: string, fim: string): number => Math.round((data(fim).getTime() - data(inicio).getTime()) / 86_400_000);

/** Dia e hora numa linha só, para quem organiza: "De 13 a 14 de março, 9h às 18h". */
export function quandoEscrito({ inicio, fim, abre, fecha }: { readonly inicio: string; readonly fim: string; readonly abre?: string | null; readonly fecha?: string | null }, hoje: string): string {
  const dia = inicio === fim ? diaPorExtenso(inicio, hoje) : periodoFalado(inicio, fim, hoje);
  return [dia, abre ? `${horaFalada(abre)}${fecha ? ` às ${horaFalada(fecha)}` : ''}` : null].filter(Boolean).join(', ');
}
