/** Textos de "Chegou o dia": números do evento e o que aconteceu em cada ponto. Regras puras. */
import { horaCurta } from '../../shared/formato';
import type { Hoje, PontoHoje } from './modelo';

const contar = (quantidade: number, singular: string, plural: string): string => `${quantidade} ${quantidade === 1 ? singular : plural}`;

export const tituloDasEntradas = (numeros: Hoje['numeros']): string => contar(numeros.entradas, 'entrada registrada', 'entradas registradas');

/** Nunca chama o número de lotação: entrada é quem passou, não quem está lá. */
export const linhasDosNumeros = (numeros: Hoje['numeros']): readonly (string | null)[] => [
  `${numeros.credenciais} credenciais válidas, ${numeros.inscritos} inscritos.`,
  numeros.leiturasNegadas ? `${contar(numeros.leiturasNegadas, 'leitura barrada', 'leituras barradas')}.` : null,
  'Conta quem passou pela entrada, não quem está no local agora.',
];

export const movimentoDoPonto = (ponto: PontoHoje): string => {
  if (!ponto.ativo) return 'Ponto desligado.';
  const partes = [contar(ponto.entradas, 'entrada', 'entradas')];
  if (ponto.saidas) partes.push(contar(ponto.saidas, 'saída', 'saídas'));
  if (ponto.negadas) partes.push(contar(ponto.negadas, 'barrada', 'barradas'));
  return `${partes.join(', ')}.`;
};

export const linhasDoPonto = (ponto: PontoHoje): readonly (string | null)[] => [
  ponto.zona ?? 'Entrada do evento',
  movimentoDoPonto(ponto),
  ponto.ultimaLeituraEm ? `Última leitura às ${horaCurta(ponto.ultimaLeituraEm)}.` : null,
];
