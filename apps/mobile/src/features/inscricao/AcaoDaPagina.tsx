/** O botão do rodapé da página do evento: um só, para o que a pessoa pode fazer agora. */
import { Botao } from '@acessa-evento/ui';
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

export function AcaoDaPagina({ evento, situacao, relacao, onInscrever, onVerIngresso }: Props) {
  if (situacao === 'inscrito') return <Botao icone="ingresso" rotulo="Ver meu ingresso" onPress={onVerIngresso} />;
  if (situacao === 'aberta') return <Botao rotulo={rotuloDeIr(precoAPartirDe(evento))} onPress={onInscrever} />;
  if (situacao !== 'esgotada') return null;
  if (relacao.relacao?.espera?.chamadaAte) return <Botao rotulo="Pegar meu ingresso" onPress={onInscrever} />;
  return relacao.relacao?.espera ? null : <Botao rotulo="Entrar na lista de espera" carregando={relacao.enviando} rotuloCarregando="Entrando…" onPress={() => relacao.esperar(true)} />;
}
