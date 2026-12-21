/**
 * Leitura do QR no credenciamento, pura: decide "pode entrar", "já entrou" ou
 * "não reconhecido" sem internet, com a lista baixada e a fila local.
 */
import { lerToken } from '../../shared/portao/token';
import type { Verificador } from '../../shared/portao/token';
import type { CheckinLocal, Pacote, Resultado } from './modelo';

/** Primeiro check-in conhecido: o que veio na lista do servidor ou o que este aparelho já fez. */
export function primeiroCheckin(ingressoId: string, pacote: Pacote, locais: readonly CheckinLocal[]): { em: string; portao: string } | null {
  const candidatos = [
    ...pacote.participantes.filter((participante) => participante.ingressoId === ingressoId && participante.checkin).map((participante) => participante.checkin as { em: string; portao: string }),
    ...locais.filter((local) => local.ingressoId === ingressoId).map((checkinLocal) => ({ em: checkinLocal.feitoEm, portao: checkinLocal.portao })),
  ];
  return candidatos.sort((primeiro, segundo) => primeiro.em.localeCompare(segundo.em))[0] ?? null;
}

export function avaliarIngresso(ingressoId: string, pacote: Pacote, locais: readonly CheckinLocal[]): Resultado {
  const participante = pacote.participantes.find((candidato) => candidato.ingressoId === ingressoId) ?? null;
  const anterior = primeiroCheckin(ingressoId, pacote, locais);
  return anterior ? { tipo: 'repetido', ingressoId, participante, anterior } : { tipo: 'valido', ingressoId, participante };
}

export function avaliarLeitura(texto: string, pacote: Pacote, verificador: Verificador, locais: readonly CheckinLocal[], agoraMs: number): Resultado {
  const leitura = lerToken(texto, verificador, pacote.evento.id, Math.floor(agoraMs / 1000));
  if (!leitura.ok) return { tipo: 'invalido', motivo: leitura.motivo };
  // Este fluxo é o da v1.0.0 e só conhece ingresso; credencial sem ingresso é lida pelo leitor por ponto.
  if (!leitura.conteudo.i) return { tipo: 'invalido', motivo: 'formato' };
  return avaliarIngresso(leitura.conteudo.i, pacote, locais);
}
