/** Um evento salvo: o ingresso, quanto falta (ou que esgotou) e o botão de tirar da lista. */
import { View } from 'react-native';
import { Bilhete, Texto, Tocavel } from '@acessa-evento/ui';
import { bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import type { EventoDesenhavel } from '../../shared/evento/bilhete';
import { quantoFalta } from '../../shared/evento/quantoFalta';

export type EventoSalvo = EventoDesenhavel & { readonly slug: string; readonly esgotado?: boolean };

interface Props {
  readonly evento: EventoSalvo;
  readonly hoje: string;
  readonly onAbrir: () => void;
  readonly onTirar: () => void;
}

export function EventoGuardado({ evento, hoje, onAbrir, onTirar }: Props) {
  return (
    <View>
      <Tocavel accessibilityRole="button" accessibilityLabel={fraseDoEvento(evento)} accessibilityHint="Abre a página do evento" onPress={onAbrir}>
        <Bilhete {...bilheteDoEvento(evento, hoje)} />
      </Tocavel>
      <View className="min-h-12 flex-row items-center justify-between pl-1.5">
        <Texto tom="suave">{evento.esgotado ? 'Esgotado' : quantoFalta(evento, hoje)}</Texto>
        <Tocavel accessibilityRole="button" accessibilityLabel={`Tirar ${evento.nome} dos salvos`} vibracao="leve" onPress={onTirar}>
          <View className="h-12 justify-center px-5"><Texto variante="rotulo">Tirar</Texto></View>
        </Tocavel>
      </View>
    </View>
  );
}
