/**
 * Cópia do relator da API (apps/api/src/shared/erros/relator.ts) para o app.
 * Relator de erros (porta) e adaptador para o Sentry sem SDK: um POST do
 * "envelope" do Sentry com fetch. Envia só o tipo, a mensagem, a pilha e
 * etiquetas técnicas (rota, id da requisição): nunca corpo, cabeçalhos,
 * e-mail ou token. Sem DSN, nada é enviado (ADR 0024).
 */
import type { Dsn } from './dsn';
import { envelopeSentry } from './envelope';

export { lerDsn } from './dsn';
export interface ContextoErro {
  readonly etiquetas?: Readonly<Record<string, string>>;
}

export interface RelatorErros {
  capturar(erro: unknown, contexto?: ContextoErro): void;
}

export const relatorNulo: RelatorErros = { capturar: () => undefined };

export interface OpcoesSentry {
  readonly dsn: Dsn;
  readonly ambiente: string;
  readonly versao: string;
  readonly plataforma: 'node' | 'javascript';
  readonly fetch?: typeof fetch;
  readonly agora?: () => Date;
  readonly aleatorio?: () => number;
  /** Para avisar no log quando o envio falha; o erro original nunca é engolido em silêncio. */
  readonly aoFalhar?: (motivo: string) => void;
}


export function relatorSentry(opcoes: OpcoesSentry): RelatorErros {
  const enviar = opcoes.fetch ?? fetch;
  return {
    capturar(erro, contexto = {}) {
      void enviar(opcoes.dsn.endpoint, {
        method: 'POST',
        headers: {
          'content-type': 'application/x-sentry-envelope',
          'x-sentry-auth': `Sentry sentry_version=7, sentry_key=${opcoes.dsn.chave}, sentry_client=acessa-evento/${opcoes.versao}`,
        },
        body: envelopeSentry(erro, contexto, opcoes),
        // AbortSignal.timeout nem sempre existe no Hermes.
        ...(typeof AbortSignal.timeout === 'function' ? { signal: AbortSignal.timeout(5000) } : {}),
      })
        .then((resposta) => {
          if (!resposta.ok) opcoes.aoFalhar?.(`HTTP ${resposta.status}`);
        })
        .catch((erro: unknown) => opcoes.aoFalhar?.(erro instanceof Error ? erro.message : String(erro)));
    },
  };
}
