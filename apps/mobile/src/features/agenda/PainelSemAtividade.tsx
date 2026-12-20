/** Coluna da direita no dobrável aberto, antes de escolher uma palestra. */
import { View } from 'react-native';
import { EstadoTela } from '@acessa-evento/ui';

export function PainelSemAtividade() {
  return (
    <View className="flex-1 justify-center bg-fundo p-6">
      <EstadoTela tipo="vazio" titulo="Escolha uma palestra" texto="Toque numa sessão da agenda para ver horário, sala e quem fala aqui, sem perder o lugar na lista." />
    </View>
  );
}
