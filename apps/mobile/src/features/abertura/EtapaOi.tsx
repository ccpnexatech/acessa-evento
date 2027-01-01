/** Abertura: a marca na página inteira e dois jeitos de seguir (ADR 0056). */
import { AberturaDaMarca, BotaoDaAbertura } from '@acessa-evento/ui';

export function EtapaOi({ onComecar, onEntrar }: { readonly onComecar: () => void; readonly onEntrar: () => void }) {
  return (
    <AberturaDaMarca>
      <BotaoDaAbertura cheio rotulo="Começar" onPress={onComecar} />
      <BotaoDaAbertura rotulo="Já tenho conta" onPress={onEntrar} />
    </AberturaDaMarca>
  );
}
