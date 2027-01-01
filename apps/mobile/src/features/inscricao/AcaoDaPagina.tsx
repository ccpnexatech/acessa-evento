/** O botão que flutua no fim da página do evento: um só, para o que a pessoa pode fazer agora. */
import { BotaoFlutuante } from '@acessa-evento/ui';
import type { DetalheEvento } from './modelo';
import { precoAPartirDe, rotuloDeIr } from './paginaDoEvento';
import type { SituacaoDaInscricao } from './paginaDoEvento';
import type { RelacaoComOEvento } from './useRelacao';

interface Props {
  readonly evento: DetalheEvento;
  readonly situacao: SituacaoDaInscricao;
  readonly relacao: RelacaoComOEvento;
  readonly onInscrever: () => void;
  readonly onVerIngresso: () => void;
}

/** O rótulo e o que ele faz; nulo quando a pessoa não tem o que fazer. */
export function acaoDaPagina({ evento, situacao, relacao, onInscrever, onVerIngresso }: Props): { rotulo: string; onPress: () => void } | null {
  const espera = relacao.relacao?.espera;
  if (situacao === 'inscrito') return { rotulo: 'Ver meu ingresso', onPress: onVerIngresso };
  if (situacao === 'aberta') return { rotulo: rotuloDeIr(precoAPartirDe(evento)), onPress: onInscrever };
  if (situacao !== 'esgotada') return null;
  if (espera?.chamadaAte) return { rotulo: 'Pegar meu ingresso', onPress: onInscrever };
  return espera ? null : { rotulo: relacao.enviando ? 'Entrando…' : 'Entrar na lista de espera', onPress: () => relacao.esperar(true) };
}

export function AcaoDaPagina(props: Props) {
  const acao = acaoDaPagina(props);
  return acao ? <BotaoFlutuante {...acao} /> : null;
}
