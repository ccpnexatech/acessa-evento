/**
 * Limite de requisições em memória, com janela fixa de 1 minuto (ADR 0033 e ADR 0059).
 *
 * Quem entrou tem a própria cota, para um Wi-Fi cheio não travar o app de
 * ninguém; quem não entrou divide a cota do IP. Um teto por IP segura quem
 * inventa sessões, e as rotas do código de acesso têm uma cota menor, porque
 * cada pedido dispara um e-mail ou testa um código.
 * A /saude fica de fora, para o monitor de disponibilidade (ADR 0010).
 *
 * O que quebra em escala: o contador vive no processo. Com mais de uma
 * instância da API, cada uma conta sozinha e o limite real vira N vezes o
 * configurado. A troca, quando houver, é pôr o contador no PostgreSQL ou num
 * Redis atrás da mesma interface.
 */
import { quemPede } from './entrada.ts';

export interface OpcoesLimitador {
  /** Requisições por minuto de cada sessão, ou de cada IP sem sessão (0 = sem limite). */
  readonly porMinuto: number;
  /** Requisições por minuto por IP nas rotas sensíveis. */
  readonly sensiveisPorMinuto: number;
  /** Teto por minuto de um IP, somando todas as pessoas atrás dele. */
  readonly porRedePorMinuto: number;
  readonly agoraMs?: () => number;
}

export type Decisao = { readonly permitido: true } | { readonly permitido: false; readonly tenteEmSegundos: number };

export interface Limitador {
  /** `autorizacao`: o cabeçalho de quem entrou. Só o resumo dele fica na memória. */
  decidir(ip: string, metodo: string, caminho: string, autorizacao?: string): Decisao;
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

export function criarLimitador(opcoes: OpcoesLimitador): Limitador {
  const agora = opcoes.agoraMs ?? Date.now;
  const janelas = new Map<string, Janela>();

  const contar = (chave: string, limite: number, instante: number): Decisao => {
    let janela = janelas.get(chave);
    if (!janela || instante - janela.inicio >= JANELA_MS) {
      if (janelas.size >= MAX_CHAVES) limpar(instante);
      janela = { inicio: instante, total: 0 };
      janelas.set(chave, janela);
    }
    janela.total += 1;
    if (janela.total <= limite) return { permitido: true };
    return { permitido: false, tenteEmSegundos: Math.max(1, Math.ceil((janela.inicio + JANELA_MS - instante) / 1000)) };
  };

  const limpar = (instante: number): void => {
    for (const [chave, janela] of janelas) if (instante - janela.inicio >= JANELA_MS) janelas.delete(chave);
  };

  return {
    decidir(ip, metodo, caminho, autorizacao) {
      if (opcoes.porMinuto <= 0 || LIVRES.has(caminho)) return { permitido: true };
      const instante = agora();
      const rede = contar(`r:${ip}`, opcoes.porRedePorMinuto, instante);
      if (!rede.permitido) return rede;
      const geral = contar(quemPede(ip, autorizacao), opcoes.porMinuto, instante);
      if (!geral.permitido) return geral;
      if (SENSIVEIS.has(`${metodo} ${caminho}`)) return contar(`s:${ip}`, opcoes.sensiveisPorMinuto, instante);
      return geral;
    },
  };
}

export { ipDoCliente } from './entrada.ts';
