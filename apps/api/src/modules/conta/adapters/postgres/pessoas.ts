/** Pessoas: conta, primeiro acesso, exportação e exclusão. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { RepositorioPessoas } from '../../application/portas.ts';
import { bytes } from './bytes.ts';
import { dadosDaPessoa } from './exportacao.ts';

export function repositorioPessoas(banco: Banco): RepositorioPessoas {
  return {
    async idPorEmailHash(emailHash) {
      const [linha] = await banco.transacao({}, (executor) => executor.consultar<{ id: string | null }>('select pessoa_por_email_hash($1) as id', [bytes(emailHash)]));
      return linha?.id ?? null;
    },
    async criar(dados) {
      await banco.transacao({ pessoaId: dados.id }, (executor) =>
        executor.consultar('insert into pessoa (id, email_cifrado, email_hash) values ($1, $2, $3)', [dados.id, bytes(dados.emailCifrado), bytes(dados.emailHash)]));
    },
    async obter(id) {
      const [linha] = await banco.transacao({ pessoaId: id }, (executor) =>
        executor.consultar<{ id: string; email_cifrado: Buffer; nome_cracha: string | null; criada_em: Date; termos: string[] }>(
          `select p.id, p.email_cifrado, p.nome_cracha, p.criada_em,
                  coalesce(array_agg(c.versao_termos order by c.versao_termos) filter (where c.versao_termos is not null), '{}') as termos
           from pessoa p left join consentimento c on c.pessoa_id = p.id
           where p.id = $1 and p.excluida_em is null group by p.id`, [id]));
      return linha ? { id: linha.id, emailCifrado: linha.email_cifrado, nomeCracha: linha.nome_cracha, criadaEm: linha.criada_em, termosAceitos: linha.termos } : null;
    },
    async concluirPrimeiroAcesso(id, nome, versao) {
      await banco.transacao({ pessoaId: id }, async (executor) => {
        await executor.consultar('update pessoa set nome_cracha = $2 where id = $1', [id, nome]);
        await executor.consultar('insert into consentimento (pessoa_id, versao_termos) values ($1, $2) on conflict do nothing', [id, versao]);
      });
    },
    async dadosParaExportar(id) {
      return banco.transacao({ pessoaId: id }, (executor) => dadosDaPessoa(executor, id));
    },
    async excluir(id) {
      await banco.transacao({ pessoaId: id }, (executor) => executor.consultar('delete from pessoa where id = $1', [id]));
    },
  };
}
