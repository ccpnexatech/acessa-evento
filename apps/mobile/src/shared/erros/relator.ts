/**
 * Cópia do relator da API (apps/api/src/shared/erros/relator.ts) para o app.
 * Relator de erros (porta) e adaptador para o Sentry sem SDK: um POST do
 * "envelope" do Sentry com fetch. Envia só o tipo, a mensagem, a pilha e
 * etiquetas técnicas (rota, id da requisição): nunca corpo, cabeçalhos,
 * e-mail ou token. Sem DSN, nada é enviado (ADR 0024).
 */
export interface ContextoErro {
  readonly etiquetas?: Readonly<Record<string, string>>;
}

export interface RelatorErros {
  capturar(erro: unknown, contexto?: ContextoErro): void;
}

export const relatorNulo: RelatorErros = { capturar: () => undefined };

export interface Dsn {
  readonly chave: string;
  readonly endpoint: string;
}

/** https://<chave>@<host>/<projeto> → endpoint de envelope. */
export function lerDsn(texto: string): Dsn | null {
  try {
    const endereco = new URL(texto);
    const projeto = endereco.pathname.replace(/^\/+|\/+$/g, '');
    if (endereco.protocol !== 'https:' || !endereco.username || !/^\d+$/.test(projeto)) return null;
    return { chave: endereco.username, endpoint: `https://${endereco.host}/api/${projeto}/envelope/` };
  } catch {
    return null;
  }
}

const hex32 = (aleatorio: () => number) => Array.from({ length: 32 }, () => Math.floor(aleatorio() * 16).toString(16)).join('');

/** Corta e-mails e tokens que possam ter vazado para a mensagem do erro. */
export function limpar(texto: string): string {
  return texto
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[e-mail]')
    .replace(/\b(Bearer\s+)?[A-Za-z0-9_-]{32,}\b/g, '[token]')
    .slice(0, 8000);
}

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

export function envelopeSentry(erro: unknown, contexto: ContextoErro, opcoes: OpcoesSentry): string {
  const agora = (opcoes.agora ?? (() => new Date()))();
  const id = hex32(opcoes.aleatorio ?? Math.random);
  const falha = erro instanceof Error ? erro : new Error(typeof erro === 'string' ? erro : 'Erro não identificado');
  const evento = {
    event_id: id,
    timestamp: agora.toISOString(),
    platform: opcoes.plataforma,
    level: 'error',
    environment: opcoes.ambiente,
    release: opcoes.versao,
    tags: contexto.etiquetas ?? {},
    exception: { values: [{ type: falha.name, value: limpar(falha.message), stacktrace: { frames: [{ filename: limpar(falha.stack ?? '').slice(0, 4000) }] } }] },
  };
  return [JSON.stringify({ event_id: id, sent_at: agora.toISOString() }), JSON.stringify({ type: 'event' }), JSON.stringify(evento)].join('\n');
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
