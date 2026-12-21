/** Montagem do estande, análise da organização, convites e credenciais do parceiro. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { RepositorioFeira } from '../../application/feira.ts';
import type { Confirma } from './sql.ts';

export const repositorioDeMontagem = (ler: Ler, confirma: Confirma): Pick<RepositorioFeira, 'salvarMontagem' | 'analisarMontagem' | 'convidar' | 'emitirCredencial'> => ({
  salvarMontagem: (pessoaId, participacao, dados) => comErroDeBanco(async () => {
    const [linha] = await ler(pessoaId,
      `insert into montagem (parceiro_evento_id, evento_id, tipo, montadora, projeto_url, art_rrt, termo_aceito_em)
       values ($1, $2, $3, $4, $5, $6, case when $7 then now() end)
       on conflict (parceiro_evento_id) do update set tipo = excluded.tipo, montadora = excluded.montadora, projeto_url = excluded.projeto_url,
         art_rrt = excluded.art_rrt, termo_aceito_em = case when $7 then coalesce(montagem.termo_aceito_em, now()) end
       returning tipo, situacao`, [participacao.id, participacao.evento.id, dados.tipo, dados.montadora, dados.projetoUrl, dados.artRrt, dados.termoAceito]);
    if (!linha) throw new Error('insert sem linha devolvida');
    return linha;
  }),
  analisarMontagem: (pessoaId, id, aprovar, observacao) => confirma(pessoaId, 'select analisar_montagem($1, $2, $3) as ok', [id, aprovar, observacao]),
  convidar: (pessoaId, participacao, emailCifrado, emailHash, papel) => comErroDeBanco(async () => {
    const [linha] = await ler<{ id: string; expiraEm: string }>(pessoaId,
      `insert into convite (organizacao_id, evento_id, parceiro_evento_id, email_cifrado, email_hash, papeis, criado_por)
       values ($1, $2, $3, $4, $5, $6, $7) returning id, expira_em as "expiraEm"`,
      [participacao.evento.organizacaoId, participacao.evento.id, participacao.id, Buffer.from(emailCifrado), Buffer.from(emailHash), [papel], pessoaId]);
    if (!linha) throw new Error('insert sem linha devolvida');
    return linha;
  }),
  emitirCredencial: (pessoaId, id, alvoId) => comErroDeBanco(async () => {
    const [linha] = await ler<{ id: string }>(pessoaId, 'select emitir_credencial_parceiro($1, $2) as id', [id, alvoId]);
    return linha?.id ?? '';
  }, { credencial_unica_ativa: 'Esta pessoa já tem credencial ativa por este parceiro.' }),
});
