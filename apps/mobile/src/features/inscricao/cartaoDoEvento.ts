/** Regras puras do cartão de evento: o que o leitor de tela ouve, a tinta da categoria e o mês da folhinha. */
import { periodo } from '../../shared/formato';
import { NOME_RECURSO_EVENTO } from './vocabularioDaInscricao';
import { NOME_TIPO_EVENTO, TIPOS_EVENTO, situacao } from './modelo';
import type { ResumoEvento, TipoEvento } from './modelo';

export type Tinta = 1 | 2 | 3 | 4 | 5;

/** Cada categoria tem uma das 5 tintas da cartela; o selo sempre leva também o nome e o ícone. */
export const tintaDoTipo = (tipo: TipoEvento): Tinta => ((TIPOS_EVENTO.findIndex((opcao) => opcao.valor === tipo) % 5) + 1) as Tinta;

export const mesAbreviado = (data: string): string =>
  new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' }).format(new Date(`${data}T12:00:00Z`)).replace('.', '').toUpperCase();

export const diaDoMes = (data: string): string => String(Number(data.slice(8, 10)));

export const nomesDosRecursos = (recursos: ResumoEvento['recursosOferecidos']): string => recursos.map((recurso) => NOME_RECURSO_EVENTO[recurso]).join(', ');

/** Rótulo do cartão para o leitor de tela: começa pelo nome (o E2E acha o cartão assim). */
export function rotuloDoCartao(evento: ResumoEvento, hoje: string): string {
  const partes = [evento.nome, periodo(evento.inicio, evento.fim), evento.local];
  if (evento.tipo) partes.push(NOME_TIPO_EVENTO[evento.tipo]);
  const momento = situacao(evento, hoje);
  if (momento === 'agora') partes.push('Acontecendo agora');
  if (momento === 'encerrado') partes.push('Encerrado');
  else if (evento.inscricoesAbertas) partes.push('Inscrições abertas');
  if (evento.recursosOferecidos.length) partes.push(`Acessibilidade: ${nomesDosRecursos(evento.recursosOferecidos)}`);
  return partes.join('. ');
}
