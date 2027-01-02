/** Os seis tipos que a pessoa escolhe ao criar, com a arte e as peças que cada um costuma ter. Textos do quadro (ADR 0060). */
import type { TipoEvento } from '../../../shared/vitrine/vocabulario';
import type { IdDaPeca } from './pecas';

export interface TipoParaCriar {
  readonly id: string;
  readonly nome: string;
  /** Como a vitrine guarda este tipo. */
  readonly tipo: TipoEvento;
  readonly arte: string;
  readonly pecas: readonly IdDaPeca[];
  readonly costumam: string;
}

export const TIPOS: readonly TipoParaCriar[] = [
  { id: 'congresso', nome: 'Congresso', tipo: 'congresso', arte: 'conversa', pecas: ['programacao', 'palestrantes', 'trabalhos', 'certificado'], costumam: 'Congressos costumam ter' },
  { id: 'exposicao', nome: 'Feira ou exposição', tipo: 'feira', arte: 'quadros', pecas: ['expositores', 'salas', 'patrocinadores'], costumam: 'Exposições costumam ter' },
  { id: 'curso', nome: 'Curso ou palestra', tipo: 'curso', arte: 'livros', pecas: ['palestrantes', 'certificado', 'espera'], costumam: 'Cursos costumam ter' },
  { id: 'festa', nome: 'Festa ou show', tipo: 'show', arte: 'barras', pecas: ['lotes', 'idade', 'cupom'], costumam: 'Festas costumam ter' },
  { id: 'corrida', nome: 'Corrida ou jogo', tipo: 'esporte', arte: 'bola', pecas: ['percursos', 'kit', 'idade'], costumam: 'Corridas costumam ter' },
  { id: 'outro', nome: 'Outro', tipo: 'encontro', arte: 'aneis', pecas: ['programacao', 'perguntas', 'equipe'], costumam: 'Você pode colocar' },
];

const PARECIDOS: Readonly<Record<string, string>> = { festival: 'festa', cultura: 'exposicao' };

export const tipoDoEvento = (tipo: string | undefined): TipoParaCriar =>
  TIPOS.find((candidato) => candidato.tipo === tipo || candidato.id === PARECIDOS[tipo ?? '']) ?? TIPOS[5] as TipoParaCriar;
