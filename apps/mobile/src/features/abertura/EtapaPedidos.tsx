/** Passo 4: o que o app pede do aparelho e da pessoa, e por quê. */
import { View } from 'react-native';
import { Texto, useTema } from '@acessa-evento/ui';
import { MolduraDoPasso } from './MolduraDoPasso';
import type { PropsPasso } from './MolduraDoPasso';
import { PEDIDOS } from './modelo';
import { Xilo } from '../../shared/xilo/Xilo';

export function EtapaPedidos(props: PropsPasso) {
  const { cartela } = useTema();
  return (
    <MolduraDoPasso {...props} titulo="O que o app pede, e por quê">
      {PEDIDOS.map((pedido) => (
        <View key={pedido.titulo} accessible className="flex-row items-start gap-3 rounded-cartao bg-superficie p-4 shadow-suave">
          <Xilo nome={pedido.simbolo} largura={28} cor={cartela.marcaForte} decorativa />
          <View className="flex-1 gap-0.5">
            <Texto variante="subtitulo">{pedido.titulo}</Texto>
            <Texto variante="corpoGrande">{pedido.texto}</Texto>
          </View>
        </View>
      ))}
    </MolduraDoPasso>
  );
}
