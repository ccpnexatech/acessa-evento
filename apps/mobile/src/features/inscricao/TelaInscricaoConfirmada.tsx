/** Fim da inscrição: a página inteira comemora. Participar é uma conquista (ADR 0056). */
import { BotaoDaAbertura, Conquista } from '@acessa-evento/ui';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import type { Ingresso } from './modelo';
import { fraseDaConquista } from './regrasDaInscricao';

export function TelaInscricaoConfirmada({ ingresso, onVerIngresso }: { readonly ingresso: Ingresso; readonly onVerIngresso: () => void }) {
  return (
    <Conquista titulo={fraseDaConquista(ingresso.nome)} texto="O seu lugar está garantido. O ingresso funciona sem internet." bilhete={{ ...bilheteDoEvento(ingresso.evento), recortado: true }}>
      <BotaoDaAbertura cheio rotulo="Ver meu ingresso" onPress={onVerIngresso} />
    </Conquista>
  );
}
