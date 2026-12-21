/** A quem o cadastro pertence e o que ele permite, conferidos antes de cada operação. */
import { ErroDominio, exigirUuid } from '../../../shared/dominio/erro.ts';
import { cadastro } from '../domain/catalogo.ts';
import type { NomeCadastro } from '../domain/catalogo.ts';
import type { RepositorioCadastros } from './portas.ts';

/** Id do evento ou da organização, se a pessoa consegue vê-lo. */
export async function resolverEscopo(
  repositorio: RepositorioCadastros, pessoaId: string, nome: NomeCadastro, referencia: string,
): Promise<string> {
  const { escopo } = cadastro(nome);
  const alvo = escopo === 'organizacao' ? exigirUuid(referencia, 'Organização') : referencia;
  const id = await repositorio.escopo(pessoaId, escopo, alvo);
  if (!id) throw new ErroDominio('nao_encontrado', escopo === 'evento' ? 'Evento não encontrado.' : 'Organização não encontrada.');
  return id;
}

export function exigirOperacao(nome: NomeCadastro, operacao: 'alterar' | 'apagar'): void {
  if (cadastro(nome).sem?.includes(operacao)) throw new ErroDominio('regra', 'Esta operação não existe para este cadastro.');
}
