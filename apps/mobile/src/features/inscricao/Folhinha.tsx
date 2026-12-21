/** Dia e mês grandes, como num calendário de parede. O leitor de tela ouve o período do cartão. */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';
import { diaDoMes, mesAbreviado } from './cartaoDoEvento';

export function Folhinha({ inicio }: { readonly inicio: string }) {
  return (
    <View className="min-h-[72px] w-16 items-center justify-center self-start rounded-2xl bg-marca-suave py-2" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Texto variante="tituloGrande" tom="sobreMarcaSuave">{diaDoMes(inicio)}</Texto>
      <Texto variante="rotulo" tom="sobreMarcaSuave">{mesAbreviado(inicio)}</Texto>
    </View>
  );
}
