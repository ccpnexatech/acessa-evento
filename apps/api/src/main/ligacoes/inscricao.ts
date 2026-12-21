/** A inscrição com o pagamento simulado (ADR 0007), o recibo por e-mail e o assinador do QR. */
import type { Logger } from '../../shared/logger.ts';
import type { Banco } from '../../shared/db/banco.ts';
import type { DependenciasConta } from '../../modules/conta/application/portas.ts';
import { CONTEXTO } from '../../modules/conta/application/acesso.ts';
import type { DependenciasInscricao } from '../../modules/inscricao/application/casos-de-uso.ts';
import { repositorioInscricao } from '../../modules/inscricao/adapters/postgres/repositorio.ts';
import { pagamentoSimulado } from '../../modules/inscricao/adapters/pagamento-simulado.ts';
import { notificadorPorEmail } from '../../modules/inscricao/adapters/recibo.ts';
import { assinadorEd25519, novaChavePrivada } from '../../shared/qr/ed25519.ts';
import type { Assinador } from '../../shared/qr/token.ts';
import type { ConfigBanco } from '../config.ts';
import { enviadorDeTexto } from './conta.ts';

/** Inscrição com o pagamento simulado do MVP (ADR 0007) e recibo pelo mesmo canal de e-mail da conta. */
export function dependenciasInscricao(banco: Banco, conta: DependenciasConta, config: ConfigBanco, logger: Logger, assinador: Assinador): DependenciasInscricao {
  return {
    assinador,
    repositorio: repositorioInscricao(banco),
    pagamento: pagamentoSimulado(),
    auditoria: conta.auditoria,
    notificador: notificadorPorEmail({
      async emailDe(pessoaId) {
        const pessoa = await conta.pessoas.obter(pessoaId);
        return pessoa ? conta.protecao.decifrar(pessoa.emailCifrado, CONTEXTO.email) : null;
      },
      enviar: enviadorDeTexto(config, logger),
    }),
  };
}

/**
 * Assinador do QR. Sem chave configurada (só fora de produção, ver config.ts),
 * gera uma temporária: os QRs emitidos deixam de valer quando a API reinicia.
 */
export function assinadorQr(config: ConfigBanco, logger: Logger): Assinador {
  if (config.qr) return assinadorEd25519(config.qr.kid, config.qr.privada);
  logger.log('warn', 'qr_chave_temporaria', { motivo: 'QR_CHAVE_PRIVADA ausente; QRs valem até a API reiniciar' });
  return assinadorEd25519('temporaria', novaChavePrivada());
}
