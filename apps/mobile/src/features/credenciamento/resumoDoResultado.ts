/** O que a tela mostra e anuncia depois de um check-in: regra pura, sem React. */
import type { TomDoVeredito } from '@acessa-evento/ui';
import { quando } from '../../shared/formato';
import type { Participante, Resultado } from './modelo';

export interface ResumoDoResultado {
  readonly tom: TomDoVeredito;
  readonly titulo: string;
  readonly participante: Participante | null;
  readonly linhas: readonly string[];
  readonly anuncio: string;
}

type Invalido = Extract<Resultado, { tipo: 'invalido' }>;

const TOM: Readonly<Record<Resultado['tipo'], TomDoVeredito>> = { valido: 'sucesso', repetido: 'aviso', invalido: 'erro' };

const TEXTO_INVALIDO: Readonly<Record<Invalido['motivo'], string>> = {
  formato: 'O código lido não é um ingresso do app.',
  assinatura: 'A assinatura do ingresso não confere.',
  vencido: 'Este ingresso está fora da validade.',
  outro_evento: 'Este ingresso é de outro evento.',
};

function tituloELinhas(resultado: Resultado, agora: number): { titulo: string; linhas: string[] } {
  if (resultado.tipo === 'invalido') return { titulo: 'Ingresso não reconhecido', linhas: [TEXTO_INVALIDO[resultado.motivo], 'Peça para abrir o ingresso no app ou busque pelo nome.'] };
  const foraDaLista = resultado.participante ? [] : ['Ingresso autêntico, mas o nome ainda não está na lista deste aparelho. Atualize a lista quando tiver internet.'];
  if (resultado.tipo === 'valido') return { titulo: 'Pode entrar', linhas: foraDaLista };
  const momento = quando(resultado.anterior.em, agora);
  const titulo = momento.startsWith('hoje') ? 'Já entrou hoje' : 'Já entrou';
  return { titulo, linhas: [`Primeiro check-in ${momento} · ${resultado.anterior.portao}.`, ...foraDaLista] };
}

export function resumoDoResultado(resultado: Resultado, agora: number): ResumoDoResultado {
  const { titulo, linhas } = tituloELinhas(resultado, agora);
  const participante = resultado.tipo === 'invalido' ? null : resultado.participante;
  const anuncio = [titulo, participante?.nome, ...linhas].filter(Boolean).join('. ');
  return { tom: TOM[resultado.tipo], titulo, participante, linhas, anuncio };
}
