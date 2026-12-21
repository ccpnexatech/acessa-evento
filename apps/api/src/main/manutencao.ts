/** Manutenção de hora em hora: expurgos com prazo e reservas de estande vencidas. Falha só registra; a próxima hora tenta de novo. */
import type { Banco } from '../shared/db/banco.ts';
import { rodarManutencao } from '../shared/db/manutencao.ts';
import type { Logger } from '../shared/logger.ts';

export function agendarManutencao(banco: Banco, logger: Logger): void {
  const manutencao = (): void => {
    rodarManutencao(banco)
      .then((resultado) => logger.log('info', 'manutencao', { ...resultado }))
      .catch((erro: unknown) => logger.log('warn', 'manutencao_falhou', { erro: erro instanceof Error ? erro.message : String(erro) }));
  };
  setInterval(manutencao, 60 * 60_000).unref();
  manutencao();
}
