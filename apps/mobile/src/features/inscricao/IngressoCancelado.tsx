/** O evento não vai mais acontecer: o bilhete, o que houve e onde está o dinheiro (ADR 0058). */
import { Bilhete, Botao, Tela } from '@acessa-evento/ui';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { CaminhoDoDinheiro } from '../../shared/participacao/CaminhoDoDinheiro';
import { useCarga } from '../../shared/hooks/useCarga';
import type { CaminhosDoIngresso } from './AcoesDoIngresso';
import type { Ingresso } from './modelo';

interface Props {
  readonly ingresso: Ingresso;
  readonly hoje: string;
  readonly caminhos?: CaminhosDoIngresso;
  readonly onVoltar: () => void;
  readonly onVerEventos: () => void;
}

export function IngressoCancelado({ ingresso: { evento }, hoje, caminhos, onVoltar, onVerEventos }: Props) {
  const { dados } = useCarga(async () => (await caminhos?.participacao.relacao(evento.slug)) ?? null, [caminhos, evento.slug]);
  const valor = dados?.ingresso?.valorCentavos ?? 0;
  return (
    <Tela titulo={`${evento.nome} foi cancelado`} texto={valor ? 'Você não precisa fazer nada.' : 'A organização avisou que não vai mais acontecer. Nada foi cobrado de você.'} voltar={onVoltar} naAba>
      <Bilhete {...bilheteDoEvento(evento, hoje)} />
      {valor ? <CaminhoDoDinheiro valorCentavos={valor} primeiro={{ titulo: 'Devolução pedida', texto: 'Você não precisa fazer nada' }} /> : null}
      <Botao rotulo="Ver outros eventos" onPress={onVerEventos} />
    </Tela>
  );
}
