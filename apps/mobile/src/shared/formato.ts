/**
 * Formatação de texto para a tela, em pt-BR: dinheiro, períodos e horas.
 * Puro, sem I/O. Toda feature formata por aqui, para o mesmo dado sair
 * igual em todas as telas.
 */

export const reais = (centavos: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(centavos / 100);

/** "1 a 3 de julho de 2026" — datas de calendário, sem fuso. Anos diferentes aparecem os dois (relatório U6). */
export function periodo(inicio: string, fim: string): string {
  const f = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...o }).format(new Date(`${d}T12:00:00Z`));
  if (inicio === fim) return f(inicio, { day: 'numeric', month: 'long', year: 'numeric' });
  if (inicio.slice(0, 4) !== fim.slice(0, 4)) {
    return `${f(inicio, { day: 'numeric', month: 'long', year: 'numeric' })} a ${f(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`;
  }
  const mesmoMes = inicio.slice(0, 7) === fim.slice(0, 7);
  return mesmoMes
    ? `${f(inicio, { day: 'numeric' })} a ${f(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`
    : `${f(inicio, { day: 'numeric', month: 'long' })} a ${f(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`;
}

export function horaCurta(iso: string, fuso = 'America/Fortaleza'): string {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

/** "hoje às 08:12" ou "em 1 jul às 08:12". */
export function quando(iso: string, agoraMs: number, fuso = 'America/Fortaleza'): string {
  const dia = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: fuso }).format(d);
  const data = new Date(iso);
  if (dia(data) === dia(new Date(agoraMs))) return `hoje às ${horaCurta(iso, fuso)}`;
  const curto = new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, day: 'numeric', month: 'short' }).format(data).replace('.', '');
  return `em ${curto} às ${horaCurta(iso, fuso)}`;
}

/** "1 de jul a 3 de jul": período curto, para cartões e listas. */
export function periodoCurto(inicio: string, fim: string): string {
  const f = (d: string) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`)).replace('.', '');
  return inicio === fim ? f(inicio) : `${f(inicio)} a ${f(fim)}`;
}
