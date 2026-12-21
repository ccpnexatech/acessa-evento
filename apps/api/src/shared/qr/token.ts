/**
 * Formato do token do QR do ingresso (ADR 0006 e 0022). Puro, sem I/O.
 *
 *   AE1.<conteúdo em base64url>.<assinatura Ed25519 em base64url>
 *
 * A assinatura cobre o texto "AE1.<conteúdo>". O conteúdo só tem ids e a
 * validade: o nome e os pedidos de acessibilidade ficam na lista que o
 * aparelho da equipe baixa, não no QR que qualquer câmera lê.
 * O app mobile tem uma cópia deste formato, travada pelo mesmo vetor de teste.
 */
import { deBase64url, paraBase64url } from './base64url.ts';

import type { AlvoQr, Assinador, ConteudoQr, LeituraQr, Verificador } from './tipos.ts';

export { deBase64url, paraBase64url } from './base64url.ts';
export type { AlvoQr, Assinador, ConteudoQr, LeituraQr, Verificador } from './tipos.ts';

export const PREFIXO = 'AE1';

const utf8 = new TextEncoder();
const deUtf8 = new TextDecoder('utf-8', { fatal: true });

export function emitirToken(pedido: AlvoQr & Pick<ConteudoQr, 'e' | 'x'>, assinador: Assinador): string {
  // A ordem das chaves faz parte do formato: o vetor de teste confere o texto exato.
  const alvo = 'i' in pedido ? { i: pedido.i } : { c: pedido.c };
  const conteudo = paraBase64url(utf8.encode(JSON.stringify({ k: assinador.kid, ...alvo, e: pedido.e, x: pedido.x })));
  const assinado = `${PREFIXO}.${conteudo}`;
  return `${assinado}.${paraBase64url(assinador.assinar(utf8.encode(assinado)))}`;
}

/** O conteúdo decodificado, com `i` ou `c` (nunca os dois); null se o formato não bate. */
function conteudoDoQr(bytes: Uint8Array): ConteudoQr | null {
  try {
    const bruto = JSON.parse(deUtf8.decode(bytes)) as Partial<ConteudoQr>;
    if (typeof bruto.k !== 'string' || typeof bruto.e !== 'string' || typeof bruto.x !== 'number') return null;
    const [temIngresso, temCredencial] = [typeof bruto.i === 'string', typeof bruto.c === 'string'];
    if (temIngresso === temCredencial) return null;
    const base = { k: bruto.k, e: bruto.e, x: bruto.x };
    return temIngresso ? { ...base, i: bruto.i as string } : { ...base, c: bruto.c as string };
  } catch {
    return null;
  }
}

/** Lê e confere um token; não sabe nada de check-in, só se o ingresso é autêntico e vale aqui. */
export function lerToken(texto: string, verificador: Verificador, eventoId: string, agoraSegundos: number): LeituraQr {
  const partes = texto.trim().split('.');
  if (partes.length !== 3 || partes[0] !== PREFIXO) return { ok: false, motivo: 'formato' };
  const [, conteudoB64 = '', assinaturaB64 = ''] = partes;
  const bytes = deBase64url(conteudoB64);
  const assinatura = deBase64url(assinaturaB64);
  if (!bytes || !assinatura || assinatura.length !== 64) return { ok: false, motivo: 'formato' };
  const conteudo = conteudoDoQr(bytes);
  if (!conteudo) return { ok: false, motivo: 'formato' };
  if (!verificador.verificar(conteudo.k, utf8.encode(`${PREFIXO}.${conteudoB64}`), assinatura)) return { ok: false, motivo: 'assinatura' };
  if (conteudo.e !== eventoId) return { ok: false, motivo: 'outro_evento' };
  if (conteudo.x < agoraSegundos) return { ok: false, motivo: 'vencido' };
  return { ok: true, conteudo };
}

/** Vale até o fim do último dia do evento, com folga de um dia para fuso e atraso. */
export function validadeDoEvento(fim: string): number {
  return Math.floor(Date.parse(`${fim}T00:00:00Z`) / 1000) + 2 * 86_400;
}
