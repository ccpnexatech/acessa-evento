/**
 * O tema do app vem do kit (`@acessa-evento/ui`, ADR 0039). Este arquivo só
 * mantém o caminho antigo para as telas; a lógica de modo, contraste e
 * cartela mora no kit. As telas leem só `useTema()`.
 */
export { ProvedorKit as TemaProvider, contornoCartao, contrasteAtivo, resolverTema, useTema } from '@acessa-evento/ui';
export type { PreferenciaContraste, ValorTema } from '@acessa-evento/ui';
