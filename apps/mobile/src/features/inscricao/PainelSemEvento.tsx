/** Coluna da direita no dobrável aberto, enquanto nenhum evento foi escolhido. */
import { View } from 'react-native';
import { EstadoTela } from '@acessa-evento/ui';

export function PainelSemEvento() {
  return (
    <View className="flex-1 justify-center bg-fundo p-6">
      <EstadoTela tipo="vazio" titulo="Escolha um evento" texto="Toque num evento da lista para ver datas, local e acessibilidade aqui, sem sair da lista." />
    </View>
  );
}
