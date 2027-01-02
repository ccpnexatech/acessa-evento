/** O que se manda num chamado: onde a pessoa está, uma mensagem e o que a equipe decidiu. Sem I/O. */
import { validarCampos } from '../../cadastros/domain/campos.ts';
import type { Campos } from '../../cadastros/domain/campos.ts';
import { ErroDominio } from '../../../shared/dominio/erro.ts';

/** O que ajuda a pessoa; é o mesmo vocabulário da inscrição e da vitrine. */
export const AJUDAS = ['libras', 'legenda', 'audiodescricao', 'acesso_sem_degraus', 'acompanhante', 'lugar_calmo'] as const;

const MENSAGEM: Campos = { texto: { tipo: 'texto', rotulo: 'Mensagem', max: 500, obrigatorio: true } };
const LUGAR: Campos = { lugar: { tipo: 'texto', rotulo: 'Onde você está', min: 2, max: 80, obrigatorio: true } };

/** O botão que a equipe tocou e como o chamado fica. */
export const ACOES = { vou: 'a_caminho', passar: 'esperando', achei: 'resolvido' } as const;
export type SituacaoNova = (typeof ACOES)[keyof typeof ACOES];

export const validarMensagem = (corpo: unknown): string => String(validarCampos(MENSAGEM, corpo, 'criar')['texto']);

export function validarChamado(corpo: unknown): { lugar: string; ajudas: string[] } {
  const { ajudas = [], ...resto } = (corpo ?? {}) as { ajudas?: unknown };
  if (!Array.isArray(ajudas) || ajudas.some((ajuda) => !(AJUDAS as readonly unknown[]).includes(ajuda))) {
    throw new ErroDominio('dados_invalidos', 'O que ajuda você: escolha entre as opções do app.');
  }
  return { lugar: String(validarCampos(LUGAR, resto, 'criar')['lugar']), ajudas: [...new Set(ajudas as string[])] };
}

export function validarAcao(corpo: unknown): SituacaoNova {
  const acao = (corpo as { acao?: unknown } | null)?.acao;
  if (typeof acao !== 'string' || !Object.hasOwn(ACOES, acao)) throw new ErroDominio('dados_invalidos', 'Diga se você vai, se já achou ou se passa para outra pessoa.');
  return ACOES[acao as keyof typeof ACOES];
}
