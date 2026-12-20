/** O que o leitor de tela ouve e o que dizer quando o assistente não abre: regras puras. */
import { ErroApi } from '../../shared/api/cliente';
import { progresso } from './modelo';
import type { Grafo } from './modelo';

/** Cada passo guarda o nó e, ao avançar, a opção escolhida (para voltar com ela marcada). */
export interface Passo { readonly id: string; readonly escolha?: number }

export function posicaoDaPergunta(grafo: Grafo, caminho: readonly Passo[]): string {
  const atual = caminho.at(-1);
  if (!atual) return '';
  const posicao = progresso(grafo, atual.id, caminho.length - 1);
  return `Pergunta ${posicao.atual} de ${posicao.total}`;
}

/** A posição e a pergunta vêm antes das opções; na resposta, o título e o texto (feature 05). */
export function anuncioDoPasso(grafo: Grafo, caminho: readonly Passo[], avaliou: boolean): string | null {
  const no = grafo.nos[caminho.at(-1)?.id ?? ''];
  if (no?.tipo === 'pergunta') return `${posicaoDaPergunta(grafo, caminho)}. ${no.texto}`;
  if (no?.tipo === 'resposta' && !avaliou) return `${no.titulo}. ${no.texto}`;
  return null;
}

export function mensagemSemAssistente(falha: unknown): string {
  if (falha instanceof ErroApi && falha.status === 0) return 'Precisamos de internet uma vez para baixar o assistente. Depois ele funciona sem conexão.';
  return falha instanceof Error ? falha.message : 'Não foi possível abrir o assistente.';
}
