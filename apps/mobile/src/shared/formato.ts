/**
 * Formatação de texto para a tela, em pt-BR: dinheiro, períodos e horas.
 * Puro, sem I/O. Toda feature formata por aqui, para o mesmo dado sair
 * igual em todas as telas.
 */

export const reais = (centavos: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(centavos / 100);

/** "R$ 40"; os centavos só aparecem quando existem. */
export const reaisCurto = (centavos: number): string => reais(centavos).replace(/,00$/, '');

/** "1 a 3 de julho de 2026" — datas de calendário, sem fuso. Anos diferentes aparecem os dois (relatório U6). */
export function periodo(inicio: string, fim: string): string {
  const formatar = (data: string, formato: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...formato }).format(new Date(`${data}T12:00:00Z`));
  if (inicio === fim) return formatar(inicio, { day: 'numeric', month: 'long', year: 'numeric' });
  if (inicio.slice(0, 4) !== fim.slice(0, 4)) {
    return `${formatar(inicio, { day: 'numeric', month: 'long', year: 'numeric' })} a ${formatar(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`;
  }
  const mesmoMes = inicio.slice(0, 7) === fim.slice(0, 7);
  return mesmoMes
    ? `${formatar(inicio, { day: 'numeric' })} a ${formatar(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`
    : `${formatar(inicio, { day: 'numeric', month: 'long' })} a ${formatar(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`;
}

export function horaCurta(iso: string, fuso = 'America/Fortaleza'): string {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

/** "hoje às 08:12" ou "em 1 jul às 08:12". */
export function quando(iso: string, agoraMs: number, fuso = 'America/Fortaleza'): string {
  const dia = (instante: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: fuso }).format(instante);
  const data = new Date(iso);
  if (dia(data) === dia(new Date(agoraMs))) return `hoje às ${horaCurta(iso, fuso)}`;
  const curto = new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, day: 'numeric', month: 'short' }).format(data).replace('.', '');
  return `em ${curto} às ${horaCurta(iso, fuso)}`;
}

/** "1 de jul a 3 de jul": período curto, para cartões e listas. */
export function periodoCurto(inicio: string, fim: string): string {
  const formatar = (data: string) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${data}T12:00:00Z`)).replace('.', '');
  return inicio === fim ? formatar(inicio) : `${formatar(inicio)} a ${formatar(fim)}`;
}
