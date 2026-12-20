/** O desenho da agenda enquanto ela chega: os dias em pílula e três linhas de sessão. */
import { View } from 'react-native';
import { Esqueleto, Texto } from '@acessa-evento/ui';

function LinhaEsqueleto() {
  return (
    <View className="flex-row items-center gap-3 px-4 py-3">
      <Esqueleto className="h-11 w-14 rounded-[14px]" />
      <View className="flex-1 gap-2">
        <Esqueleto className="h-4 w-3/4 rounded-pilula" />
        <Esqueleto className="h-3 w-1/2 rounded-pilula" />
      </View>
    </View>
  );
}

export function EsqueletoDaAgenda() {
  return (
    <View className="gap-4" accessible accessibilityRole="progressbar" accessibilityLabel="Carregando a agenda">
      <Texto variante="rotulo" tom="suave">Carregando a agenda…</Texto>
      <Esqueleto className="h-12 w-full rounded-pilula" />
      <View className="rounded-bloco bg-superficie py-1 shadow-cartao">
        <LinhaEsqueleto />
        <LinhaEsqueleto />
        <LinhaEsqueleto />
      </View>
    </View>
  );
}
