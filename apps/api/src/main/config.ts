/** Lê e valida a configuração do ambiente uma vez, no início (falha cedo). */
import { lerDsn } from '../shared/erros/relator.ts';
import { lerBanco, lerCors } from './config-banco.ts';
import { lerLimite } from './config-protecao.ts';
import type { Ambiente, Config, Variaveis } from './config-tipos.ts';

export type { Ambiente, Config, ConfigBanco, ConfigEmail, ConfigLimite, ConfigQr } from './config-tipos.ts';

const AMBIENTES: readonly Ambiente[] = ['desenvolvimento', 'teste', 'producao'];

export function lerConfig(env: Variaveis): Config {
  const erros: string[] = [];

  const portaTexto = env['PORTA'] ?? '3333';
  const porta = Number(portaTexto);
  if (!Number.isInteger(porta) || porta < 0 || porta > 65_535) erros.push(`PORTA inválida: "${portaTexto}"`);

  const ambiente = (env['AMBIENTE'] ?? 'desenvolvimento') as Ambiente;
  if (!AMBIENTES.includes(ambiente)) erros.push(`AMBIENTE inválido: "${ambiente}" (use ${AMBIENTES.join(', ')})`);

  const corsOrigens = lerCors(env, ambiente, erros);

  const banco = lerBanco(env, ambiente, erros);

  const textoDsn = env['SENTRY_DSN'];
  const sentryDsn = textoDsn ? lerDsn(textoDsn) : null;
  if (textoDsn && !sentryDsn) erros.push('SENTRY_DSN inválido: use https://<chave>@<host>/<projeto>');

  const limite = lerLimite(env, ambiente, erros);

  if (erros.length) throw new Error(`Configuração inválida:\n- ${erros.join('\n- ')}`);
  return { porta, ambiente, corsOrigens, ...(banco ? { banco } : {}), ...(sentryDsn ? { sentryDsn } : {}), ...(limite ? { limite } : {}) };
}
