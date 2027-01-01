/** O dia de hoje e a contagem, como a lista e a busca escrevem. */
export const hojeEm = (fuso = 'America/Fortaleza'): string => new Intl.DateTimeFormat('en-CA', { timeZone: fuso }).format(new Date());

export const contagemDeEventos = (total: number): string => (total === 1 ? '1 evento' : `${total} eventos`);
