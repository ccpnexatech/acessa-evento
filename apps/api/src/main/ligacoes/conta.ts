/** O módulo conta e o envio de e-mail (código de acesso, recibos e convites) pelo provedor configurado. */
import type { Logger } from '../../shared/logger.ts';
import type { Banco } from '../../shared/db/banco.ts';
import { CifradorAesGcm } from '../../shared/cripto/aes-gcm.ts';
import type { DependenciasConta } from '../../modules/conta/application/portas.ts';
import { auditoriaPostgres, registrosAcessoPostgres, repositorioCodigos, repositorioPessoas, repositorioSessoes } from '../../modules/conta/adapters/postgres/repositorios.ts';
import { enviadorDeCodigo, enviadorDesenvolvimento, enviarPeloBrevo, enviarPelaResend } from '../../modules/conta/adapters/email.ts';
import type { EnviarTexto } from '../../modules/conta/adapters/email.ts';
import { aleatorioComCodigoDeTeste, aleatorioSeguro } from '../../modules/conta/adapters/aleatorio.ts';
import type { ConfigBanco } from '../config.ts';

/** Liga as portas do módulo conta às implementações reais (Postgres, e-mail, node:crypto). */
export function dependenciasConta(banco: Banco, config: ConfigBanco, logger: Logger): DependenciasConta {
  return {
    codigos: repositorioCodigos(banco),
    pessoas: repositorioPessoas(banco),
    sessoes: repositorioSessoes(banco),
    auditoria: auditoriaPostgres(banco),
    email: config.email.provedor === 'dev' ? enviadorDesenvolvimento(logger) : enviadorDeCodigo(enviadorDeTexto(config, logger)),
    protecao: new CifradorAesGcm(config.chaves),
    aleatorio: config.codigoDeTeste ? aleatorioComCodigoDeTeste(config.codigoDeTeste) : aleatorioSeguro,
    relogio: { agora: () => new Date() },
    registros: registrosAcessoPostgres(banco),
  };
}

/** Envio de texto simples pelo mesmo canal do código de acesso; em desenvolvimento só registra o assunto. */
export function enviadorDeTexto(config: ConfigBanco, logger: Logger): EnviarTexto {
  const email = config.email;
  if (email.provedor === 'dev') return async (_para, assunto) => logger.log('info', 'email_dev', { assunto });
  const opcoes = { chave: email.chave, remetente: email.remetente };
  const enviar = email.provedor === 'resend' ? enviarPelaResend : enviarPeloBrevo;
  return (para, assunto, texto, html) => enviar(opcoes, para, assunto, texto, html);
}
