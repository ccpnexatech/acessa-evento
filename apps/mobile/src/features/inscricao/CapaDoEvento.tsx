/**
 * Topo da página do evento: campo na cor clara da chave do evento com a gravura
 * de bandeirolas na cor da marca. É só decoração: o leitor de tela pula para o título.
 */
import { View } from 'react-native';
import { Xilo } from '../../shared/xilo/Xilo';

export function CapaDoEvento() {
  return (
    <View testID="capa-do-evento" className="items-center rounded-bloco bg-marca-clara px-4 py-6">
      <Xilo nome="faixaBandeirolas" largura="cheia" decorativa />
    </View>
  );
}
