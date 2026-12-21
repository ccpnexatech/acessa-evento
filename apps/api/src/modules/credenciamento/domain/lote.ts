/** O lote de check-ins que o aparelho envia: até 200, cada um com id, ingresso, portão, método e horário. Puro. */
import { ErroCredenciamento } from './tipos.ts';
import type { CheckinEnviado } from './tipos.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// 200 check-ins cabem com folga no limite de 64 KB do corpo.
export const MAXIMO_POR_LOTE = 200;
/** Hora do aparelho pode estar errada, mas não a ponto de vir do futuro distante. */
const TOLERANCIA_FUTURO_MS = 10 * 60_000;

const invalido = (mensagem: string) => new ErroCredenciamento('dados_invalidos', mensagem);

export function validarLote(corpo: unknown, agoraMs: number): CheckinEnviado[] {
  const lista = (corpo as { checkins?: unknown } | null)?.checkins;
  if (!Array.isArray(lista) || lista.length === 0) throw invalido('Envie a lista de check-ins.');
  if (lista.length > MAXIMO_POR_LOTE) throw invalido(`Envie no máximo ${MAXIMO_POR_LOTE} check-ins por vez.`);
  return lista.map((bruto: unknown, posicao) => {
    const item = (bruto ?? {}) as Record<string, unknown>;
    const onde = `Check-in ${posicao + 1}`;
    if (typeof item['id'] !== 'string' || !UUID.test(item['id'])) throw invalido(`${onde}: id inválido.`);
    if (typeof item['ingressoId'] !== 'string' || !UUID.test(item['ingressoId'])) throw invalido(`${onde}: ingresso inválido.`);
    const portao = typeof item['portao'] === 'string' ? item['portao'].trim() : '';
    if (portao.length < 1 || portao.length > 40) throw invalido(`${onde}: informe o portão (até 40 letras).`);
    if (item['metodo'] !== 'qr' && item['metodo'] !== 'manual') throw invalido(`${onde}: método inválido.`);
    // Check-in manual só com documento conferido (feature 04, "Check-in manual").
    if (item['metodo'] === 'manual' && item['documentoConferido'] !== true) throw invalido(`${onde}: confira um documento com foto antes do check-in manual.`);
    const feito = typeof item['feitoEm'] === 'string' ? Date.parse(item['feitoEm']) : Number.NaN;
    if (Number.isNaN(feito) || feito > agoraMs + TOLERANCIA_FUTURO_MS) throw invalido(`${onde}: horário inválido.`);
    return { id: item['id'].toLowerCase(), ingressoId: item['ingressoId'].toLowerCase(), portao, metodo: item['metodo'], feitoEm: new Date(feito).toISOString() };
  });
}
