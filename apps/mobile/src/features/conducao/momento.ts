/** Dia e hora como a pessoa digita ("13/03/2027 09:00") e como a API guarda (instante). Regras puras. */
const FUSO = 'America/Fortaleza';

/** "2027-03-13T12:00:00Z" → "13/03/2027 09:00", no fuso do evento. */
export function momentoEscrito(instante: string): string {
  const partes = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(instante));
  const parte = (tipo: string) => partes.find((candidata) => candidata.type === tipo)?.value ?? '';
  return `${parte('day')}/${parte('month')}/${parte('year')} ${parte('hour')}:${parte('minute')}`;
}

export function momentoLido(texto: string): string | null {
  const [, dia, mes, ano, hora, minuto] = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(texto.trim()) ?? [];
  if (!ano || Number(hora) > 23 || Number(minuto) > 59) return null;
  const data = new Date(`${ano}-${mes}-${dia}T${hora}:${minuto}:00-03:00`);
  return Number.isNaN(data.getTime()) || momentoEscrito(data.toISOString()) !== texto.trim() ? null : data.toISOString();
}

export const mascaraMomento = (texto: string): string => {
  const digitos = texto.replace(/\D/g, '').slice(0, 12);
  const data = [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4, 8)].filter(Boolean).join('/');
  const hora = [digitos.slice(8, 10), digitos.slice(10, 12)].filter(Boolean).join(':');
  return hora ? `${data} ${hora}` : data;
};

export const mascaraDia = (texto: string): string => mascaraMomento(texto).slice(0, 10);

/** O período novo a partir do dia digitado, com a mesma duração de antes. */
export function novoPeriodo(dia: string, { inicio, fim }: { readonly inicio: string; readonly fim: string }): { inicio: string; fim: string } | null {
  const lido = momentoLido(`${dia} 12:00`);
  if (!lido) return null;
  const duracao = Date.parse(fim) - Date.parse(inicio);
  const novo = lido.slice(0, 10);
  return { inicio: novo, fim: new Date(Date.parse(novo) + duracao).toISOString().slice(0, 10) };
}
