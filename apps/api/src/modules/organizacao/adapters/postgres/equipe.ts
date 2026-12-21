/** A equipe do evento: listar, definir papéis e remover. */
import type { Banco } from '../../../../shared/db/banco.ts';
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import { ErroDominio } from '../../../../shared/dominio/erro.ts';
import type { Membro, RepositorioOrganizacao } from '../../application/organizacao.ts';

export const repositorioDaEquipe = (banco: Banco, ler: Ler): Pick<RepositorioOrganizacao, 'equipe' | 'definirMembro' | 'removerMembro'> => ({
  equipe: (pessoaId, eventoId) => ler<Membro & Record<string, unknown>>(pessoaId,
    'select pessoa_id as "pessoaId", nome, papeis, cargo, exibir_publico as "exibirPublico" from equipe_do_evento($1)', [eventoId]),
  definirMembro: (pessoaId, eventoId, alvoId, dados) => comErroDeBanco(() => banco.transacao({ pessoaId }, async (executor) => {
    // Sem permissão, apagar e atualizar não dão erro (a política só esconde as linhas): pergunta ao banco antes.
    const [papel] = await executor.consultar<{ ok: boolean }>("select tem_papel($1, array['admin']) as ok", [eventoId]);
    if (!papel?.ok) throw new ErroDominio('sem_permissao', 'Só a administração do evento monta a equipe.');
    await executor.consultar('delete from membro_organizacao where evento_id = $1 and pessoa_id = $2 and papel <> all ($3::text[])', [eventoId, alvoId, dados.papeis]);
    await executor.consultar(
      `insert into membro_organizacao (evento_id, pessoa_id, papel) select $1, $2, unnest($3::text[])
       on conflict (evento_id, pessoa_id, papel) do nothing`, [eventoId, alvoId, dados.papeis]);
    await executor.consultar('update membro_organizacao set cargo = $3, exibir_publico = $4 where evento_id = $1 and pessoa_id = $2', [eventoId, alvoId, dados.cargo, dados.exibirPublico]);
  })),
  removerMembro: async (pessoaId, eventoId, alvoId) =>
    (await ler(pessoaId, 'delete from membro_organizacao where evento_id = $1 and pessoa_id = $2 returning papel', [eventoId, alvoId])).length > 0,
});
