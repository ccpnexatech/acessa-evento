/** O formato da configuração já validada: porta, ambiente, banco, e-mail, QR, Sentry e limite de requisições. */
import type { KeyObject } from 'node:crypto';
import type { Chaves } from '../shared/cripto/aes-gcm.ts';
import type { Dsn } from '../shared/erros/relator.ts';

export type Ambiente = 'desenvolvimento' | 'teste' | 'producao';

export type Variaveis = Readonly<Record<string, string | undefined>>;

export type ConfigEmail =
  | { readonly provedor: 'dev' }
  | { readonly provedor: 'resend' | 'brevo'; readonly chave: string; readonly remetente: string };

export interface ConfigBanco {
  /** Usuário da API (papel app_api). */
  readonly url: string;
  readonly chaves: Chaves;
  readonly email: ConfigEmail;
  /** Código de entrada das contas de exemplo; só existe com AMBIENTE=teste (ADR 0057). */
  readonly codigoDeTeste?: string;
  /** Chave Ed25519 que assina o QR dos ingressos. Fora de produção, sem ela, a API gera uma temporária. */
  readonly qr?: ConfigQr;
}

export interface ConfigQr {
  readonly kid: string;
  readonly privada: KeyObject;
}

export interface Config {
  readonly porta: number;
  readonly ambiente: Ambiente;
  readonly corsOrigens: readonly string[];
  /** Ausente = a API sobe sem banco e só responde a /saude. */
  readonly banco?: ConfigBanco;
  /** DSN do Sentry; sem ele, erros ficam só no log (ADR 0024). */
  readonly sentryDsn?: Dsn;
  /** Limite de requisições por pessoa e por rede (ADR 0059). Ligado sempre em produção. */
  readonly limite?: ConfigLimite;
}

export interface ConfigLimite {
  readonly porMinuto: number;
  readonly porRedePorMinuto: number;
  readonly sensiveisPorMinuto: number;
  /** A API está atrás de um proxy (Render) que põe o IP real no fim do X-Forwarded-For. */
  readonly confiarProxy: boolean;
}
