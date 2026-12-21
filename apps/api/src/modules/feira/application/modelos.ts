/** O que os casos de uso da feira leem e devolvem. */

export type Linha = Readonly<Record<string, unknown>>;
export interface EventoFeira {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly organizacaoId: string;
  readonly organizacao: string;
}
export interface Participacao {
  readonly id: string; readonly parceiro: string; readonly categoria: string; readonly situacao: string; readonly papel: string | null;
  readonly evento: EventoFeira;
}
export interface Resumo { readonly estandes: number; readonly areaM2: number; readonly investimentoCentavos: number; readonly nivel: string | null; readonly credenciaisDireito: number }
