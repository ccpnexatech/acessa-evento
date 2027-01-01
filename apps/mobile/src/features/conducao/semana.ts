/** Os números da semana: quantas pessoas chegaram por dia e a frase que resume. Regras puras. */
export interface Semana {
  readonly dias: readonly { readonly dia: string; readonly novos: number }[];
  readonly recursos: readonly { readonly recurso: string; readonly quantidade: number | null }[];
  readonly opinioes: readonly { readonly nota: number; readonly texto: string | null }[];
}

/** Uma frase sobre a semana, com o que dá para fazer. Sem previsão quando ainda há pouco para dizer. */
export function fraseDaSemana(dias: Semana['dias'], livres: number): string {
  const novos = dias.reduce((total, { novos: doDia }) => total + doDia, 0);
  if (livres <= 0) return 'Lotou. Quem desistir abre vaga para a lista de espera.';
  if (!novos) return 'Ninguém novo nesta semana. Que tal compartilhar o evento?';
  const semanas = Math.ceil(livres / novos);
  return semanas <= 4 ? `Neste ritmo, lota em ${semanas === 1 ? 'uma semana' : `${semanas} semanas`}.` : `${novos === 1 ? '1 pessoa nova' : `${novos} pessoas novas`} nesta semana.`;
}

/** Quantas pessoas iam no fim daquele dia: o total de hoje menos quem chegou depois. */
export const confirmadosAte = (dias: Semana['dias'], dia: string, total: number): number =>
  total - dias.filter((candidato) => candidato.dia > dia).reduce((soma, { novos }) => soma + novos, 0);

export const diaDaSemana = (dia: string): string => new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${dia}T12:00:00Z`)).replace('.', '');
