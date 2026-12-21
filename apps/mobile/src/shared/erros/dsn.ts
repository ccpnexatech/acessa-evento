/** O DSN do Sentry (https://<chave>@<host>/<projeto>) e o endereço de envelope que sai dele. */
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
