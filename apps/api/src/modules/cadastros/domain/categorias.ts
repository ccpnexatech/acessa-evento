/** Categorias de quem participa de um evento, e as que cabem a um parceiro. */
export const CATEGORIAS = [
  'congressista', 'palestrante', 'convidado', 'expositor', 'equipe',
  'alimentacao', 'entretenimento', 'limpeza', 'seguranca', 'montagem', 'marketing',
] as const;
export type Categoria = (typeof CATEGORIAS)[number];

const SO_DE_PESSOA: readonly string[] = ['congressista', 'palestrante', 'convidado', 'equipe'];

/** Categorias que um parceiro (pessoa jurídica) pode ter num evento. */
export const CATEGORIAS_PARCEIRO = CATEGORIAS.filter((categoria) => !SO_DE_PESSOA.includes(categoria));
