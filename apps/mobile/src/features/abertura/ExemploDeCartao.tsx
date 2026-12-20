/** Um cartão de evento de exemplo, para ver o contraste escolhido na hora. */
import { View } from 'react-native';
import { Cartao, Selo, Texto } from '@acessa-evento/ui';

export function ExemploDeCartao() {
  return (
    <Cartao>
      <View className="flex-row flex-wrap gap-2">
        <Selo rotulo="Show" icone="show" tom={1} />
        <Selo rotulo="Inscrições abertas" tom="sucesso" icone="sucesso" />
      </View>
      <Texto variante="titulo">Forró pé de serra acessível</Texto>
      <Texto tom="suave">Sábado, 20h, Centro Dragão do Mar</Texto>
      <View className="flex-row flex-wrap gap-2">
        <Selo rotulo="Libras" tom="neutro" />
        <Selo rotulo="Sem degraus" tom="neutro" />
      </View>
    </Cartao>
  );
}
