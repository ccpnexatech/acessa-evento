/** Códigos de acesso de uso único, guardados só como hash. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { RepositorioCodigos } from '../../application/portas.ts';
import { bytes } from './bytes.ts';

export function repositorioCodigos(banco: Banco): RepositorioCodigos {
  return {
    async contarDesde(emailHash, desde) {
      const [linha] = await banco.transacao({}, (executor) =>
        executor.consultar<{ total: string }>('select count(*) as total from codigo_acesso where email_hash = $1 and criado_em >= $2', [bytes(emailHash), desde]));
      return Number(linha?.total ?? 0);
    },
    async salvar(dados) {
      await banco.transacao({}, (executor) =>
        executor.consultar('insert into codigo_acesso (email_hash, codigo_hash, expira_em) values ($1, $2, $3)', [bytes(dados.emailHash), bytes(dados.codigoHash), dados.expiraEm]));
    },
    async ultimoNaoUsado(emailHash) {
      const [linha] = await banco.transacao({}, (executor) =>
        executor.consultar<{ id: string; codigo_hash: Buffer; expira_em: Date; tentativas: number }>(
          `select id, codigo_hash, expira_em, tentativas from codigo_acesso
           where email_hash = $1 and usado_em is null order by criado_em desc, id desc limit 1`, [bytes(emailHash)]));
      return linha ? { id: linha.id, codigoHash: linha.codigo_hash, expiraEm: linha.expira_em, tentativas: linha.tentativas } : null;
    },
    async registrarErro(id) {
      const [linha] = await banco.transacao({}, (executor) =>
        executor.consultar<{ tentativas: number }>('update codigo_acesso set tentativas = least(tentativas + 1, 5) where id = $1 returning tentativas', [id]));
      return linha?.tentativas ?? 0;
    },
    async marcarUsado(id) {
      await banco.transacao({}, (executor) => executor.consultar('update codigo_acesso set usado_em = now() where id = $1', [id]));
    },
  };
}
