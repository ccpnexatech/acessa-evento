/**
 * Carregando com texto dito e escrito: nunca um giro mudo.
 */
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Texto } from '../base/Texto.tsx';

export function Carregando({ rotulo = 'Carregando' }: { readonly rotulo?: string }) {
  const { cartela } = useTema();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={rotulo} style={estilos.carregando}>
      <ActivityIndicator color={cartela.marca} size="large" accessibilityElementsHidden importantForAccessibility="no" />
      <Texto tom="suave" centro>{rotulo}</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  carregando: { alignItems: 'center', gap: espaco['3'], paddingVertical: espaco['8'] },
});
