/**
 * Leitor por ponto (feature 08): tipos do pacote e das leituras, o texto de
 * cada recusa e a busca por nome. A decisão de cada leitura fica em `leitura.ts`.
 */
import type { Excecao, MotivoNegado, Regra } from './regra';
import { NOME_DA_CATEGORIA } from '../../shared/portao/rotulos';
import { semAcento } from '../../shared/texto';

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

/** O que a equipe lê na tela quando a leitura não libera. Texto, não só cor. */
export function explicar(resultado: Exclude<ResultadoLeitura, { tipo: 'liberado' | 'repetido' }>): { titulo: string; oQueFazer: string } {
  if (resultado.tipo === 'negado') {
    if (resultado.motivo === 'credencial_revogada') return { titulo: 'Credencial cancelada', oQueFazer: 'Encaminhe à organização.' };
    if (resultado.motivo === 'excecao') return { titulo: 'Não entra aqui', oQueFazer: 'A organização barrou esta pessoa nesta área. Encaminhe à coordenação.' };
    if (resultado.motivo === 'zona_desconhecida') return { titulo: 'Ponto desatualizado', oQueFazer: 'Sincronize este aparelho com internet e leia de novo.' };
    return { titulo: 'Não entra aqui', oQueFazer: `${NOME_DA_CATEGORIA[resultado.credencial.categoria] ?? 'Esta categoria'} não tem acesso a esta área.` };
  }
  if (resultado.motivo === 'vencido') return { titulo: 'QR vencido', oQueFazer: 'Peça para a pessoa abrir o app com internet e mostrar o QR de novo.' };
  if (resultado.motivo === 'outro_evento') return { titulo: 'QR de outro evento', oQueFazer: 'Confira se a pessoa abriu o ingresso deste evento.' };
  if (resultado.motivo === 'desconhecida') return { titulo: 'Fora da lista deste aparelho', oQueFazer: 'Sincronize com internet e leia de novo, ou busque pelo nome.' };
  return { titulo: 'QR não reconhecido', oQueFazer: 'Peça o QR do Acessa Evento, ou busque a pessoa pelo nome.' };
}


export function buscarCredencial(pacote: PacoteAcessos, termo: string): Credencial[] {
  const procurado = semAcento(termo.trim());
  if (procurado.length < 2) return [];
  return pacote.credenciais.filter((credencial) => !credencial.revogada && semAcento(credencial.nome).includes(procurado)).slice(0, 30);
}
