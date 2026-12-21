/**
 * Leitor por ponto (feature 08): tipos do pacote e das leituras. A decisão
 * fica em `leitura.ts`; o texto de cada recusa e a busca, em `explicacao.ts`.
 */
import type { Excecao, MotivoNegado, Regra } from './regra';

export interface Credencial {
  readonly id: string;
  readonly ingressoId: string | null;
  readonly nome: string;
  readonly categoria: string;
  readonly tipo: string | null;
  readonly recursos: readonly string[];
  readonly revogada: boolean;
  readonly entrada: { readonly em: string; readonly portao: string } | null;
}
export interface Zona { readonly id: string; readonly nome: string; readonly aberta: boolean }
export interface Ponto { readonly id: string; readonly nome: string; readonly zonaId: string | null; readonly tipo: string; readonly modo: 'entrada_unica' | 'passagem_livre' }
export interface Meia { readonly id: string; readonly credencialId: string; readonly motivo: string; readonly resultado: string | null; readonly documento: string }

export interface PacoteAcessos {
  readonly evento: { readonly id: string; readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string };
  readonly chaves: readonly { readonly kid: string; readonly publica: string }[];
  readonly credenciais: readonly Credencial[];
  readonly zonas: readonly Zona[];
  readonly regras: readonly Regra[];
  readonly excecoes: readonly Excecao[];
  readonly pontos: readonly Ponto[];
  readonly meias: readonly Meia[];
  readonly geradoEm: string;
}

/** Leitura feita neste aparelho, no formato que a API recebe em /acessos/:slug/leituras. */
export interface LeituraLocal {
  readonly id: string;
  readonly credencialId: string;
  readonly pontoId: string;
  readonly sentido: 'entrada' | 'saida';
  readonly resultado: 'liberado' | 'negado';
  readonly metodo: 'qr' | 'manual';
  readonly feitoEm: string;
  readonly documentoConferido?: true;
}

export type ResultadoLeitura =
  | { readonly tipo: 'liberado'; readonly credencial: Credencial; readonly meia: Meia | null }
  | { readonly tipo: 'repetido'; readonly credencial: Credencial; readonly anterior: { readonly em: string; readonly onde: string } }
  | { readonly tipo: 'negado'; readonly credencial: Credencial; readonly motivo: MotivoNegado }
  | { readonly tipo: 'invalido'; readonly motivo: 'formato' | 'assinatura' | 'vencido' | 'outro_evento' | 'desconhecida' };
