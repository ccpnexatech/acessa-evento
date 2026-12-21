/** Credenciais: listar, garantir a pessoa, emitir e revogar. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { CredencialLista, RepositorioAcessos } from '../../application/acessos.ts';
import type { Ler } from '../../../../shared/db/ler.ts';

const MENSAGENS = {
  credencial_unica_ativa: 'Esta pessoa já tem uma credencial ativa dessa categoria neste evento.',
} as const;

export const repositorioDeCredenciais = (ler: Ler): Pick<RepositorioAcessos, 'credenciais' | 'garantirPessoa' | 'emitir' | 'revogar'> => ({
  credenciais: (pessoaId, eventoId) => comErroDeBanco(async () => {
    const linhas = await ler<{ credencial_id: string; ingresso_id: string | null; nome: string; categoria: string; tipo: string | null; recursos: string[]; revogada_em: Date | null; entrada_em: Date | null; entrada_portao: string | null }>(
      pessoaId, 'select * from lista_credenciais($1)', [eventoId]);
    return linhas.map((linha): CredencialLista => ({
      id: linha.credencial_id, ingressoId: linha.ingresso_id, nome: linha.nome, categoria: linha.categoria as CredencialLista['categoria'], tipo: linha.tipo,
      recursos: linha.recursos, revogada: linha.revogada_em !== null,
      entrada: linha.entrada_em ? { em: linha.entrada_em.toISOString(), portao: linha.entrada_portao ?? '' } : null,
    }));
  }),
  garantirPessoa: (pessoaId, emailCifrado, emailHash) => comErroDeBanco(async () => {
    const [linha] = await ler<{ id: string }>(pessoaId, 'select garantir_pessoa($1, $2) as id', [Buffer.from(emailCifrado), Buffer.from(emailHash)]);
    return linha?.id ?? '';
  }),
  emitir: (pessoaId, eventoId, alvoId, categoria) => comErroDeBanco(async () => {
    const [linha] = await ler<{ id: string }>(pessoaId,
      'insert into credencial (evento_id, pessoa_id, categoria, emitida_por) values ($1, $2, $3, $4) returning id', [eventoId, alvoId, categoria, pessoaId]);
    return linha?.id ?? '';
  }, MENSAGENS),
  revogar: async (pessoaId, eventoId, credencialId, motivo) => (await ler(pessoaId,
    // Credencial de congressista se cancela pelo ingresso, não aqui.
    `update credencial set revogada_em = now(), revogada_por = $4, motivo = $3
     where id = $1 and evento_id = $2 and revogada_em is null and ingresso_id is null returning id`, [credencialId, eventoId, motivo, pessoaId])).length > 0,
});
