/** Quanto custa entrar e quantas pessoas cabem. A meia-entrada sai sozinha quando há preço, porque é lei. Regras puras. */
import { reaisCurto } from '../../shared/formato';
import type { TipoDeIngresso, Valores } from './modelo';

/** A API pede um número; isto é "sem limite de vagas". */
export const SEM_LIMITE = 1_000_000;
/** A lei garante 40% dos lugares para a meia-entrada. */
const PARTE_DA_MEIA = 0.4;

export interface PrecoDaEntrada { readonly reais: string; readonly vagas: string }

export function precoGuardado(tipos: readonly TipoDeIngresso[]): PrecoDaEntrada {
  const inteira = tipos.find(({ modalidade }) => modalidade === 'inteira') ?? tipos[0];
  const vagas = tipos.reduce((soma, tipo) => soma + tipo.vagas, 0);
  return { reais: inteira?.precoCentavos ? String(Math.round(inteira.precoCentavos / 100)) : '', vagas: !vagas || vagas >= SEM_LIMITE ? '' : String(vagas) };
}

export function entradaEscrita(tipos: readonly TipoDeIngresso[]): string {
  if (!tipos.length) return '';
  const { reais: preco, vagas } = precoGuardado(tipos);
  return `${preco ? reaisCurto(Number(preco) * 100) : 'Gratuito'}, ${vagas ? `${Number(vagas).toLocaleString('pt-BR')} vagas` : 'sem limite de vagas'}`;
}

/** Os tipos de ingresso que aquele preço pede: um só de graça, ou inteira e meia. */
export function tiposPara({ reais: preco, vagas }: PrecoDaEntrada): readonly Valores[] {
  const centavos = Number(preco || 0) * 100;
  const total = Number(vagas || SEM_LIMITE);
  if (!centavos) return [{ nome: 'Entrada', precoCentavos: 0, vagas: total, modalidade: 'inteira' }];
  const meias = Math.ceil(total * PARTE_DA_MEIA);
  return [{ nome: 'Inteira', precoCentavos: centavos, vagas: total - meias, modalidade: 'inteira' }, { nome: 'Meia-entrada', precoCentavos: centavos / 2, vagas: meias, modalidade: 'meia' }];
}
