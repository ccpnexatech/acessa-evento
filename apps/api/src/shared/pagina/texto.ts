/** Textos das páginas públicas: escapar HTML e o período do evento por extenso. */

export function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** "1 a 3 de julho de 2026", como no app. As datas chegam como AAAA-MM-DD. */
export function periodo(inicio: string, fim: string): string {
  const data = (dia: string, opcoes: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...opcoes }).format(new Date(`${dia}T12:00:00Z`));
  const completo: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  if (inicio === fim) return data(inicio, completo);
  if (inicio.slice(0, 4) !== fim.slice(0, 4)) return `${data(inicio, completo)} a ${data(fim, completo)}`;
  return inicio.slice(0, 7) === fim.slice(0, 7)
    ? `${data(inicio, { day: 'numeric' })} a ${data(fim, completo)}`
    : `${data(inicio, { day: 'numeric', month: 'long' })} a ${data(fim, completo)}`;
}
