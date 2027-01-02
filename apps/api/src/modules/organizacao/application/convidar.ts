/** Criar o convite com o e-mail cifrado, auditar sem o e-mail e avisar a pessoa convidada. */
import { textoDoConvite } from '../domain/organizacao.ts';
import type { DadosConvite } from '../domain/organizacao.ts';
import type { DependenciasOrganizacao } from './portas.ts';

/** Mesmo contexto de cifra do e-mail da conta: o índice do convite tem de bater com o da pessoa. */
export const CONTEXTO_EMAIL = 'pessoa.email';

export interface AlvoDoConvite {
  readonly organizacaoId: string;
  readonly eventoId: string | null;
}

export interface NomesDoConvite {
  readonly organizacao: string;
  readonly evento: string | null;
}

export async function convidar(
  dependencias: DependenciasOrganizacao, pessoaId: string, dados: DadosConvite, alvo: AlvoDoConvite, nomes: NomesDoConvite,
): Promise<{ id: string; expiraEm: string }> {
  const { protecao } = dependencias;
  const convite = await dependencias.repositorio.criarConvite(pessoaId, {
    ...alvo,
    emailCifrado: protecao.cifrar(dados.email, CONTEXTO_EMAIL),
    emailHash: protecao.indice(dados.email, CONTEXTO_EMAIL),
    nome: dados.nome,
    papeis: dados.papeis,
  });
  // O e-mail convidado não vai para a auditoria: ela guarda quem convidou e para quê.
  await dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'convite.criar', dados: { ...alvo, conviteId: convite.id, papeis: dados.papeis } });
  const { assunto, texto } = textoDoConvite({ ...nomes, papeis: dados.papeis });
  await dependencias.enviarEmail(dados.email, assunto, texto).catch(() => undefined);
  return convite;
}
