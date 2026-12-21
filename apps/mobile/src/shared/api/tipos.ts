/** Os tipos do cliente HTTP: o requisitor completo (status, ETag) e o atalho que só devolve os dados. */
export type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RespostaHttp<T> {
  readonly status: number;
  readonly dados: T | undefined;
  readonly etag: string | null;
}

/** Acesso completo à resposta (status, ETag); 304 não é erro. */
export type Requisitor = <T>(metodo: Metodo, caminho: string, opcoes?: { corpo?: unknown; cabecalhos?: Record<string, string> }) => Promise<RespostaHttp<T>>;

/** Atalho para o caso comum: só os dados. */
export type ClienteApi = <T>(metodo: Metodo, caminho: string, corpo?: unknown) => Promise<T>;
