/** Regras puras do cartão de evento: o que o leitor de tela ouve e o preço escrito no resumo. */
import { avisoDaSituacao } from '../../shared/evento/bilhete';
import { periodo, reaisCurto } from '../../shared/formato';
import { NOME_RECURSO_EVENTO } from './vocabularioDaInscricao';
import { NOME_TIPO_EVENTO, situacao } from './modelo';
import type { ResumoEvento } from './modelo';

export const nomesDosRecursos = (recursos: ResumoEvento['recursosOferecidos']): string => recursos.map((recurso) => NOME_RECURSO_EVENTO[recurso]).join(', ');

/** "Você vai", "Esgotado", "De graça", "R$ 40". */
export function precoDoCartao(evento: ResumoEvento, vai: boolean): string {
  if (vai) return 'Você vai';
  if (evento.esgotado) return 'Esgotado';
  if (!evento.inscricoesAbertas) return 'Inscrições fechadas';
  return evento.menorPrecoCentavos ? reaisCurto(evento.menorPrecoCentavos) : 'De graça';
}

/** Rótulo do cartão para o leitor de tela: começa pelo nome (o E2E acha o cartão assim). */
export function rotuloDoCartao(evento: ResumoEvento, hoje: string): string {
  const partes = [evento.nome, periodo(evento.inicio, evento.fim), evento.local];
  if (evento.tipo) partes.push(NOME_TIPO_EVENTO[evento.tipo]);
  const mudanca = avisoDaSituacao(evento.situacao);
  if (mudanca) partes.push(mudanca);
  const momento = situacao(evento, hoje);
  if (momento === 'agora') partes.push('Acontecendo agora');
  if (momento === 'encerrado') partes.push('Encerrado');
  else if (evento.inscricoesAbertas) partes.push(evento.esgotado ? 'Esgotado' : 'Inscrições abertas');
  if (evento.recursosOferecidos.length) partes.push(`Acessibilidade: ${nomesDosRecursos(evento.recursosOferecidos)}`);
  return partes.join('. ');
}
