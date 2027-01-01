/** Fim da inscrição: a página inteira comemora. Participar é uma conquista (ADR 0056). */
import { BotaoDaAbertura, Conquista } from '@acessa-evento/ui';
import type { Ingresso } from './modelo';
import { quandoE } from './quandoAcontece';
import { fraseDaConquista } from './regrasDaInscricao';
import { hojeEm } from './vitrine';

interface Props {
  readonly ingresso: Ingresso;
  readonly onVerIngresso: () => void;
  readonly onFechar: () => void;
}

export function TelaInscricaoConfirmada({ ingresso, onVerIngresso, onFechar }: Props) {
  return (
    <Conquista titulo={fraseDaConquista(ingresso.nome)} texto="O seu lugar está garantido." evento={ingresso.evento} pessoa={ingresso.nome ?? 'Seu ingresso'} quando={quandoE(ingresso.evento, hojeEm())} aoFechar={onFechar}>
      <BotaoDaAbertura cheio branco rotulo="Ver meu ingresso" onPress={onVerIngresso} />
    </Conquista>
  );
}
