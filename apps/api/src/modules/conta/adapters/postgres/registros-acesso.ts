/**
 * Registros de acesso do Marco Civil (ADR 0040). A entrada sempre grava; o uso grava
 * uma vez por pessoa, IP e dia (UTC), lembrado em memória para não escrever a cada requisição.
 * Reiniciar a API só repete um registro do dia, o que não faz mal.
 */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { RegistrosAcesso } from '../../application/portas.ts';

export function registrosAcessoPostgres(banco: Banco, agora: () => Date = () => new Date()): RegistrosAcesso {
  const vistos = new Set<string>();
  let dia = '';
  return {
    async registrar(registro) {
      const hoje = agora().toISOString().slice(0, 10);
      if (hoje !== dia) {
        vistos.clear();
        dia = hoje;
      }
      const chave = `${registro.pessoaId}|${registro.ip}`;
      if (registro.evento === 'uso' && vistos.has(chave)) return;
      await banco.transacao({ pessoaId: registro.pessoaId }, (executor) => executor.consultar('select registrar_acesso($1, $2::inet, $3)', [registro.pessoaId, registro.ip, registro.evento]));
      // Só depois de gravar: se o banco falhar, a próxima requisição tenta de novo.
      vistos.add(chave);
    },
  };
}
