/** O desenho da lista enquanto os eventos chegam: três cartões com folhinha e duas linhas. */
import { View } from 'react-native';
import { Esqueleto, Texto } from '@acessa-evento/ui';

function CartaoEsqueleto() {
  return (
    <View className="flex-row gap-4 rounded-cartao bg-superficie p-4 shadow-cartao">
      <Esqueleto className="h-16 w-16 rounded-bloco" />
      <View className="flex-1 justify-center gap-3">
        <Esqueleto className="h-4 w-3/4 rounded-pilula" />
        <Esqueleto className="h-3 w-1/2 rounded-pilula" />
      </View>
    </View>
  );
}

export function EsqueletoDaLista() {
  return (
    <View className="gap-4" accessible accessibilityRole="progressbar" accessibilityLabel="Carregando eventos">
      <Texto variante="rotulo" tom="suave">Carregando eventos…</Texto>
      <CartaoEsqueleto />
      <CartaoEsqueleto />
      <CartaoEsqueleto />
    </View>
  );
}
