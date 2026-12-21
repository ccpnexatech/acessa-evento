/**
 * O "envelope" do Sentry montado à mão: só o tipo, a mensagem, a pilha e as
 * etiquetas técnicas, sem e-mail nem token (ADR 0024).
 */
import type { ContextoErro, OpcoesSentry } from './relator.ts';

const hex32 = (aleatorio: () => number) => Array.from({ length: 32 }, () => Math.floor(aleatorio() * 16).toString(16)).join('');

/** Corta e-mails e tokens que possam ter vazado para a mensagem do erro. */
export function limpar(texto: string): string {
  return texto
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[e-mail]')
    .replace(/\b(Bearer\s+)?[A-Za-z0-9_-]{32,}\b/g, '[token]')
    .slice(0, 8000);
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
