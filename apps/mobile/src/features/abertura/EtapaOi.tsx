/** Abertura: a marca na página inteira e dois jeitos de seguir (ADR 0056). */
import { AberturaDaMarca, BotaoDaAbertura } from '@acessa-evento/ui';

interface Props {
  readonly onComecar: () => void;
  readonly onEntrar: () => void;
  readonly onExplorar: () => void;
}

export function EtapaOi({ onComecar, onEntrar, onExplorar }: Props) {
  return (
    <AberturaDaMarca frase="Evento bom é evento em que todo mundo chega.">
      <BotaoDaAbertura cheio rotulo="Começar" onPress={onComecar} />
      <BotaoDaAbertura rotulo="Já tenho conta" onPress={onEntrar} />
      <BotaoDaAbertura rotulo="Ver eventos sem entrar" onPress={onExplorar} />
    </AberturaDaMarca>
  );
}
