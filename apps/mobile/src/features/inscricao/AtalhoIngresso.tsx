/** O ingresso do evento da vez no topo de Hoje (feature 03, "Valor em 3 segundos"), com o botão que abre o QR. */
import { View } from 'react-native';
import { Bilhete, Botao, Texto } from '@acessa-evento/ui';
import { bilheteDoEvento, fraseDoEvento } from '../../shared/evento/bilhete';
import type { Ingresso } from './modelo';

interface Props {
  readonly ingresso: Ingresso;
  readonly onMostrar: () => void;
}

export function AtalhoIngresso({ ingresso, onMostrar }: Props) {
  return (
    <View className="gap-3">
      <Bilhete {...bilheteDoEvento(ingresso.evento)} descricao={fraseDoEvento(ingresso.evento)} recortado />
      <Texto tom="suave">{ingresso.checkin ? 'Você já entrou.' : `${ingresso.tipo}. Funciona sem internet.`}</Texto>
      <Botao icone="leitor" rotulo="Mostrar QR" onPress={onMostrar} />
    </View>
  );
}
