/** O relator de erros da API: Sentry quando há SENTRY_DSN; sem ele, nada sai da API (ADR 0024). */
import { relatorNulo, relatorSentry } from '../shared/erros/relator.ts';
import type { RelatorErros } from '../shared/erros/relator.ts';
import type { Logger } from '../shared/logger.ts';
import type { Config } from './config-tipos.ts';

export function relatorDaConfig(config: Config, versao: string, logger: Logger): RelatorErros {
  if (!config.sentryDsn) return relatorNulo;
  const aoFalhar = (motivo: string) => logger.log('warn', 'sentry_falhou', { motivo });
  return relatorSentry({ dsn: config.sentryDsn, ambiente: config.ambiente, versao, plataforma: 'node', aoFalhar });
}
