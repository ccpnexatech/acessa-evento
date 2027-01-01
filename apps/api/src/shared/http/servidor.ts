/**
 * Adaptador entre node:http e o contrato interno (Requisicao/Resposta).
 * Concentra o que toda rota precisa: id da requisição, cabeçalhos de
 * segurança, CORS por lista, limite e validação do corpo JSON, erros no
 * formato Problem Details (RFC 9457) e log de acesso. Cada parte mora num
 * arquivo: atender.ts, cabecalhos.ts, corpo.ts, problema.ts e entrada.ts.
 */
import { createServer } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import type { RelatorErros } from '../erros/relator.ts';
import type { Logger } from '../logger.ts';
import { atender } from './atender.ts';
import { cabecalhosBase, cabecalhosDoCorpo, preflight } from './cabecalhos.ts';
import { normalizar } from './entrada.ts';
import type { Limitador } from './limitador.ts';
import { problema } from './problema.ts';
import type { Roteador } from './roteador.ts';
import type { Resposta } from './tipos.ts';

export { semPrefixoV4 } from './entrada.ts';

export interface OpcoesServidor {
  readonly roteador: Roteador;
  readonly logger: Logger;
  readonly corsOrigens: readonly string[];
  readonly producao: boolean;
  readonly limiteCorpoBytes?: number;
  /** Para onde vão os erros inesperados (500), além do log. */
  readonly relator?: RelatorErros;
  /** Limite por pessoa e por rede (ADR 0059); ausente = sem limite. */
  readonly limitador?: Limitador;
  /** A API roda atrás de um proxy que acrescenta o IP real ao X-Forwarded-For. */
  readonly confiarProxy?: boolean;
}

export function criarServidor(opcoes: OpcoesServidor): Server {
  const servidor = createServer((requisicao, resposta) => void responder(requisicao, resposta, opcoes));
  servidor.requestTimeout = 15_000;
  servidor.headersTimeout = 10_000;
  servidor.keepAliveTimeout = 5_000;
  return servidor;
}

async function responder(requisicao: IncomingMessage, saida: ServerResponse, opcoes: OpcoesServidor): Promise<void> {
  const inicio = performance.now();
  const id = randomUUID();
  const { origin: origem } = requisicao.headers;
  const caminho = new URL(requisicao.url ?? '/', 'http://local').pathname;
  const cabecalhos = cabecalhosBase(id, origem, opcoes.corsOrigens, opcoes.producao);
  let resposta: Resposta;
  try {
    resposta = requisicao.method === 'OPTIONS' ? preflight(origem, opcoes.corsOrigens) : await atender(requisicao, id, opcoes, cabecalhos);
  } catch (erro) {
    resposta = problema(erro, id, opcoes.logger);
    if (resposta.status === 500) opcoes.relator?.capturar(erro, { etiquetas: { rota: `${requisicao.method ?? ''} ${normalizar(caminho)}`, requisicao: id } });
  }
  saida.writeHead(resposta.status, { ...cabecalhos, ...cabecalhosDoCorpo(resposta), ...resposta.cabecalhos });
  saida.end(resposta.html ?? (resposta.corpo !== undefined ? JSON.stringify(resposta.corpo) : undefined));
  const duracaoMs = Math.round(performance.now() - inicio);
  opcoes.logger.log('info', 'requisicao', { id, metodo: requisicao.method, caminho, status: resposta.status, duracaoMs });
}
