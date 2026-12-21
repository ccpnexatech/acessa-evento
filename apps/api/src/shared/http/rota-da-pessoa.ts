/** Rota que exige sessão: o manipulador recebe a pessoa e devolve status e corpo, já sem cache compartilhado. */
import { PRIVADO, traduzirDominio } from './dominio.ts';
import type { Manipulador, Requisicao, Resposta } from './tipos.ts';

export interface QuemExige {
  exigir(requisicao: Requisicao): Promise<{ pessoaId: string }>;
}

export type ManipuladorDaPessoa = (pessoaId: string, requisicao: Requisicao) => Promise<[number, unknown?]>;

export const rotaDaPessoa = (identificacao: QuemExige) => (manipular: ManipuladorDaPessoa): Manipulador =>
  traduzirDominio(async (requisicao): Promise<Resposta> => {
    const { pessoaId } = await identificacao.exigir(requisicao);
    const [status, corpo] = await manipular(pessoaId, requisicao);
    return corpo === undefined ? { status } : { status, cabecalhos: PRIVADO, corpo };
  });

/** Trabalho que não devolve corpo: responde 204. */
export const semConteudo = (trabalho: Promise<unknown>): Promise<[number]> => trabalho.then(() => [204]);
