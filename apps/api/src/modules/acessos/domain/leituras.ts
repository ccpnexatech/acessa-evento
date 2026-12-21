/** Validação do lote de leituras que o leitor envia quando volta a ter internet. */
import { UUID } from '../../../shared/dominio/erro.ts';
import { invalido, objeto } from './campos.ts';
import type { Leitura } from './tipos.ts';

export const MAXIMO_POR_LOTE = 200;
const TOLERANCIA_FUTURO_MS = 10 * 60_000;

function uuidDa(leitura: Record<string, unknown>, onde: string, campo: string, obrigatorio: boolean): string | null {
  const valor = leitura[campo];
  if (valor === undefined || valor === null) {
    if (obrigatorio) throw invalido(`${onde}: ${campo} inválido.`);
    return null;
  }
  if (typeof valor !== 'string' || !UUID.test(valor)) throw invalido(`${onde}: ${campo} inválido.`);
  return valor.toLowerCase();
}

function validarLeitura(bruta: unknown, posicao: number, agoraMs: number): Leitura {
  const leitura = objeto(bruta);
  const onde = `Leitura ${posicao + 1}`;
  const uuid = (campo: string, obrigatorio = false) => uuidDa(leitura, onde, campo, obrigatorio);
  const [credencialId, ingressoId, pontoId] = [uuid('credencialId'), uuid('ingressoId'), uuid('pontoId')];
  if ((credencialId === null) === (ingressoId === null)) throw invalido(`${onde}: informe a credencial ou o ingresso.`);
  const portao = typeof leitura['portao'] === 'string' ? leitura['portao'].trim() : '';
  if (pontoId === null && (portao.length < 1 || portao.length > 40)) throw invalido(`${onde}: informe o ponto de leitura.`);
  const sentido = leitura['sentido'] ?? 'entrada';
  if (sentido !== 'entrada' && sentido !== 'saida') throw invalido(`${onde}: sentido inválido.`);
  const resultado = leitura['resultado'] ?? 'liberado';
  if (resultado !== 'liberado' && resultado !== 'negado') throw invalido(`${onde}: resultado inválido.`);
  const metodo = leitura['metodo'];
  if (metodo !== 'qr' && metodo !== 'manual') throw invalido(`${onde}: método inválido.`);
  // Liberar à mão só com documento conferido, como na v1 (feature 04).
  if (metodo === 'manual' && resultado === 'liberado' && leitura['documentoConferido'] !== true) {
    throw invalido(`${onde}: confira um documento com foto antes de liberar à mão.`);
  }
  const feito = typeof leitura['feitoEm'] === 'string' ? Date.parse(leitura['feitoEm']) : Number.NaN;
  if (Number.isNaN(feito) || feito > agoraMs + TOLERANCIA_FUTURO_MS) throw invalido(`${onde}: horário inválido.`);
  const id = uuid('id', true) as string;
  return { id, credencialId, ingressoId, pontoId, portao: portao || null, sentido, resultado, metodo, feitoEm: new Date(feito).toISOString() };
}

export function validarLeituras(corpo: unknown, agoraMs: number): Leitura[] {
  const lista = objeto(corpo)['leituras'];
  if (!Array.isArray(lista) || lista.length === 0) throw invalido('Envie a lista de leituras.');
  if (lista.length > MAXIMO_POR_LOTE) throw invalido(`Envie no máximo ${MAXIMO_POR_LOTE} leituras por vez.`);
  return lista.map((bruta: unknown, posicao) => validarLeitura(bruta, posicao, agoraMs));
}
