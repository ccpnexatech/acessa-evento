/**
 * Limite de requisições por IP, em memória, com janela fixa de 1 minuto (ADR 0033).
 *
 * Duas cotas por IP: uma geral e uma menor para rotas sensíveis (pedir e usar
 * o código de acesso), onde cada pedido dispara um e-mail ou testa um código.
 * A /saude fica de fora, para o monitor de disponibilidade (ADR 0010).
 *
 * O que quebra em escala: o contador vive no processo. Com mais de uma
 * instância da API, cada uma conta sozinha e o limite real vira N vezes o
 * configurado. A troca, quando houver, é pôr o contador no PostgreSQL ou num
 * Redis atrás da mesma interface.
 */
export interface OpcoesLimitador {
  /** Requisições por minuto por IP em qualquer rota (0 = sem limite). */
  readonly porMinuto: number;
  /** Requisições por minuto por IP nas rotas sensíveis. */
  readonly sensiveisPorMinuto: number;
  readonly agoraMs?: () => number;
}

export type Decisao = { readonly permitido: true } | { readonly permitido: false; readonly tenteEmSegundos: number };

export interface Limitador {
  decidir(ip: string, metodo: string, caminho: string): Decisao;
}

const JANELA_MS = 60_000;
const SENSIVEIS = new Set(['POST /acesso/codigo', 'POST /acesso/entrar']);
const LIVRES = new Set(['/saude']);
/** Acima disto, a limpeza de janelas vencidas roda antes de contar (memória limitada). */
const MAX_CHAVES = 10_000;

interface Janela {
  inicio: number;
  total: number;
}

export function criarLimitador(o: OpcoesLimitador): Limitador {
  const agora = o.agoraMs ?? Date.now;
  const janelas = new Map<string, Janela>();

  const contar = (chave: string, limite: number, t: number): Decisao => {
    let j = janelas.get(chave);
    if (!j || t - j.inicio >= JANELA_MS) {
      if (janelas.size >= MAX_CHAVES) limpar(t);
      j = { inicio: t, total: 0 };
      janelas.set(chave, j);
    }
    j.total += 1;
    if (j.total <= limite) return { permitido: true };
    return { permitido: false, tenteEmSegundos: Math.max(1, Math.ceil((j.inicio + JANELA_MS - t) / 1000)) };
  };

  const limpar = (t: number): void => {
    for (const [chave, j] of janelas) if (t - j.inicio >= JANELA_MS) janelas.delete(chave);
  };

  return {
    decidir(ip, metodo, caminho) {
      if (o.porMinuto <= 0 || LIVRES.has(caminho)) return { permitido: true };
      const t = agora();
      const geral = contar(`g:${ip}`, o.porMinuto, t);
      if (!geral.permitido) return geral;
      if (SENSIVEIS.has(`${metodo} ${caminho}`)) return contar(`s:${ip}`, o.sensiveisPorMinuto, t);
      return geral;
    },
  };
}

/**
 * IP de quem chamou. Atrás de um proxy confiável (Render), o proxy acrescenta o
 * IP real no FIM do X-Forwarded-For; o começo pode ter sido escrito pelo cliente.
 */
export function ipDoCliente(xff: string | undefined, socket: string | undefined, confiarProxy: boolean): string {
  if (confiarProxy && xff) {
    const ultimo = xff.split(',').map((p) => p.trim()).filter(Boolean).at(-1);
    if (ultimo) return ultimo;
  }
  return socket ?? 'desconhecido';
}
