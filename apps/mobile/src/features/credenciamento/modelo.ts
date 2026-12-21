/**
 * Regras do credenciamento no aparelho da equipe (feature 04), puras:
 * a leitura do QR decide "pode entrar", "já entrou" ou "não reconhecido"
 * sem internet, com a lista baixada e a fila local.
 */
import { lerToken } from '../../shared/portao/token';
import type { Verificador } from '../../shared/portao/token';
import { semAcento } from '../../shared/texto';

export interface Participante {
  readonly ingressoId: string;
  readonly nome: string;
  readonly tipo: string;
  readonly recursos: readonly string[];
  readonly checkin: { readonly em: string; readonly portao: string } | null;
}

export interface Pacote {
  readonly evento: { readonly id: string; readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string };
  readonly chaves: readonly { readonly kid: string; readonly publica: string }[];
  readonly participantes: readonly Participante[];
  readonly geradoEm: string;
}

export interface CheckinLocal {
  readonly id: string;
  readonly ingressoId: string;
  readonly portao: string;
  readonly metodo: 'qr' | 'manual';
  readonly feitoEm: string;
  readonly documentoConferido?: true;
}

export type Resultado =
  | { readonly tipo: 'valido'; readonly ingressoId: string; readonly participante: Participante | null }
  | { readonly tipo: 'repetido'; readonly ingressoId: string; readonly participante: Participante | null; readonly anterior: { readonly em: string; readonly portao: string } }
  | { readonly tipo: 'invalido'; readonly motivo: 'formato' | 'assinatura' | 'vencido' | 'outro_evento' };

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


export function buscarPorNome(pacote: Pacote, termo: string): Participante[] {
  const procurado = semAcento(termo.trim());
  if (procurado.length < 2) return [];
  return pacote.participantes.filter((participante) => semAcento(participante.nome).includes(procurado)).slice(0, 30);
}


export interface EntradaRecente {
  readonly ingressoId: string;
  readonly nome: string;
  readonly tipo: string;
  readonly em: string;
  readonly portao: string;
}

/** Quantas pessoas já entraram e as últimas entradas, da mais nova para a mais antiga. */
export function entradasDoEvento(
  participantes: readonly Participante[],
  primeiraEntrada: (ingressoId: string) => { readonly em: string; readonly portao: string } | null,
  limite = 5,
): { readonly total: number; readonly ultimas: readonly EntradaRecente[] } {
  const entradas = participantes.flatMap((participante) => {
    const entrada = primeiraEntrada(participante.ingressoId);
    return entrada ? [{ ingressoId: participante.ingressoId, nome: participante.nome, tipo: participante.tipo, ...entrada }] : [];
  });
  const ultimas = [...entradas].sort((primeiro, segundo) => Date.parse(segundo.em) - Date.parse(primeiro.em)).slice(0, limite);
  return { total: entradas.length, ultimas };
}
