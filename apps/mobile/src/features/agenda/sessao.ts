/** Regras puras do detalhe da sessão. */
import type { Atividade } from './modelo';
import { duracao, hora } from './tempo';

/** Os três números do topo da sessão: começa, dura e onde (quando há sala). */
export function numerosDaSessao(atividade: Pick<Atividade, 'inicio' | 'fim' | 'sala'>, fuso: string) {
  return [
    { valor: hora(atividade.inicio, fuso), legenda: 'Começa' },
    { valor: duracao(atividade.inicio, atividade.fim), legenda: 'Duração' },
    ...(atividade.sala ? [{ valor: atividade.sala.nome, legenda: 'Onde' }] : []),
  ];
}
