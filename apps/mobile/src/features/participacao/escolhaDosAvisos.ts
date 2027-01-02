/** O que a pessoa quer saber. Fica no aparelho, e decide o que aparece no alto de Avisos. Regras puras. */
export const ESCOLHAS = [
  { id: 'mudou', nome: 'Mudou algo no seu evento', texto: 'Sala, horário ou portão', ligado: true },
  { id: 'comeca', nome: 'Vai começar', texto: '15 minutos antes do que você escolheu', ligado: true },
  { id: 'novos', nome: 'Novos eventos', texto: 'No máximo um por semana', ligado: false },
] as const;
export const COMO_CHEGA = [{ id: 'silencio', nome: 'Silêncio à noite', texto: 'Das 22h às 7h. Só cancelamento passa', ligado: true }] as const;

const PADRAO = [...ESCOLHAS, ...COMO_CHEGA].filter(({ ligado }) => ligado).map(({ id }) => id).join(',');
export const CHAVE_DA_ESCOLHA = 'avisos-escolhidos';
export const ESCOLHA_PADRAO = PADRAO;

export const estaNaEscolha = (guardado: string, id: string): boolean => guardado.split(',').includes(id);
/** Nada escolhido também é uma escolha: guarda "nenhum", para não voltar ao padrão. */
export function trocarNaEscolha(guardado: string, id: string): string {
  const atuais = guardado.split(',').filter((outro) => outro && outro !== 'nenhum');
  return (atuais.includes(id) ? atuais.filter((outro) => outro !== id) : [...atuais, id]).join(',') || 'nenhum';
}
