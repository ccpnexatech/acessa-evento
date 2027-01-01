/**
 * Atende uma requisição: confere o método e o limite de requisições, lê o corpo,
 * resolve a rota e chama o manipulador. Qualquer erro vira um problema (RFC 9457).
 */
import { isIP } from 'node:net';
import type { IncomingMessage } from 'node:http';
import { lerJson } from './corpo.ts';
import { achatar, ipDoCliente, normalizar, semPrefixoV4 } from './entrada.ts';
import type { OpcoesServidor } from './servidor.ts';
import { ErroHttp } from './tipos.ts';
import type { Metodo, Resposta } from './tipos.ts';

const METODOS = new Set<Metodo>(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
const COM_CORPO = new Set<Metodo>(['POST', 'PUT', 'PATCH']);

/** `cabecalhos` recebe o Retry-After quando o limite barra o pedido. */
export async function atender(requisicao: IncomingMessage, id: string, opcoes: OpcoesServidor, cabecalhos: Record<string, string>): Promise<Resposta> {
  const metodo = requisicao.method as Metodo;
  if (!METODOS.has(metodo)) throw new ErroHttp(405, 'metodo_nao_permitido', 'Método não suportado.');
  const url = new URL(requisicao.url ?? '/', 'http://local');
  const caminho = normalizar(url.pathname);
  const entrada = achatar(requisicao.headers);
  const ip = ipDoCliente(entrada['x-forwarded-for'], requisicao.socket.remoteAddress, opcoes.confiarProxy ?? false);
  const decisao = opcoes.limitador?.decidir(ip, metodo, caminho, entrada['authorization']);
  if (decisao && !decisao.permitido) {
    cabecalhos['retry-after'] = String(decisao.tenteEmSegundos);
    throw new ErroHttp(429, 'muitas_requisicoes', `Muitas requisições. Tente de novo em ${decisao.tenteEmSegundos} s.`);
  }
  const corpo = COM_CORPO.has(metodo) ? await lerJson(requisicao, opcoes.limiteCorpoBytes ?? 64 * 1024) : undefined;
  const rota = opcoes.roteador.resolver(metodo, caminho);
  return rota.manipulador({
    id, metodo, caminho, corpo,
    parametros: rota.parametros,
    consulta: url.searchParams,
    cabecalhos: entrada,
    ...(isIP(ip) ? { ip: semPrefixoV4(ip) } : {}),
  });
}
