/** O que a tela mostra e anuncia depois de uma leitura: regra pura, sem React. */
import { quando } from '../../shared/formato';
import { NOME_DA_CATEGORIA } from '../../shared/portao/rotulos';
import { explicar } from './explicacao';
import type { Credencial, ResultadoLeitura } from './modelo';

export type TomDoResultado = 'sucesso' | 'aviso' | 'erro';

export interface ResumoDoResultado {
  readonly tom: TomDoResultado;
  readonly titulo: string;
  readonly credencial: Credencial | null;
  readonly categoria: string | null;
  readonly linhas: readonly string[];
  readonly acao: string;
  readonly anuncio: string;
}

const TOM: Readonly<Record<ResultadoLeitura['tipo'], TomDoResultado>> = { liberado: 'sucesso', repetido: 'aviso', negado: 'erro', invalido: 'erro' };

function tituloELinhas(resultado: ResultadoLeitura, agora: number): { titulo: string; linhas: string[] } {
  if (resultado.tipo === 'liberado') return { titulo: 'Pode entrar', linhas: [] };
  if (resultado.tipo === 'repetido') {
    const momento = quando(resultado.anterior.em, agora);
    return { titulo: momento.startsWith('hoje') ? 'Já entrou hoje' : 'Já entrou', linhas: [`Primeira entrada ${momento}, em ${resultado.anterior.onde}.`] };
  }
  const explicacao = explicar(resultado);
  return { titulo: explicacao.titulo, linhas: [explicacao.oQueFazer] };
}

export function resumoDoResultado(resultado: ResultadoLeitura, agora: number): ResumoDoResultado {
  const { titulo, linhas } = tituloELinhas(resultado, agora);
  const credencial = resultado.tipo === 'invalido' ? null : resultado.credencial;
  const categoria = credencial ? [NOME_DA_CATEGORIA[credencial.categoria] ?? credencial.categoria, credencial.tipo].filter(Boolean).join(' · ') : null;
  const acao = resultado.tipo === 'invalido' ? 'Tentar de novo' : 'Ler o próximo';
  const anuncio = [titulo, credencial?.nome, categoria, ...linhas].filter(Boolean).join('. ');
  return { tom: TOM[resultado.tipo], titulo, credencial, categoria, linhas, acao, anuncio };
}
