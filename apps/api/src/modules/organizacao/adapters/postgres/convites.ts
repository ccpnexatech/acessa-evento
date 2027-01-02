/** Convites para a equipe: listar, criar, cancelar e aceitar. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { ConviteSalvo, RepositorioOrganizacao } from '../../application/organizacao.ts';

export const repositorioDeConvites = (ler: Ler): Pick<RepositorioOrganizacao, 'convites' | 'criarConvite' | 'revogarConvite' | 'aceitarConvite'> => ({
  convites: (pessoaId, eventoId) => ler<ConviteSalvo & Record<string, unknown>>(pessoaId,
    `select id, email_cifrado as "emailCifrado", nome, papeis, expira_em as "expiraEm",
            case when aceito_em is not null then 'aceito' when revogado_em is not null then 'cancelado'
                 when expira_em <= now() then 'vencido' else 'aguardando' end as situacao
     from convite where evento_id = $1 and parceiro_evento_id is null order by criado_em desc`, [eventoId]),
  criarConvite: (pessoaId, convite) => comErroDeBanco(async () => {
    const [linha] = await ler<{ id: string; expiraEm: string }>(pessoaId,
      `insert into convite (organizacao_id, evento_id, parceiro_evento_id, email_cifrado, email_hash, papeis, criado_por, nome)
       values ($1, $2, $3, $4, $5, $6, $7, $8) returning id, expira_em as "expiraEm"`,
      [convite.organizacaoId, convite.eventoId, convite.parceiroEventoId ?? null, Buffer.from(convite.emailCifrado), Buffer.from(convite.emailHash), convite.papeis, pessoaId, convite.nome ?? null]);
    if (!linha) throw new Error('insert sem linha devolvida');
    return linha;
  }),
  revogarConvite: async (pessoaId, id) =>
    (await ler(pessoaId, 'update convite set revogado_em = now() where id = $1 and aceito_em is null and revogado_em is null returning id', [id])).length > 0,
  async aceitarConvite(pessoaId, id) {
    const [linha] = await ler<{ ok: boolean }>(pessoaId, 'select aceitar_convite($1) as ok', [id]);
    return Boolean(linha?.ok);
  },
});
