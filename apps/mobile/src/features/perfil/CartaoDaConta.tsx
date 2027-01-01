/** Quem entrou: rosto, nome e o caminho para os próprios dados. */
import { View } from 'react-native';
import { Avatar, Texto, Tocavel } from '@acessa-evento/ui';

export function CartaoDaConta({ nome, onEditar }: { readonly nome: string; readonly onEditar: () => void }) {
  return (
    <View className="mt-1 flex-row items-center gap-4">
      <Avatar nome={nome || 'Você'} tamanho={84} />
      <View className="flex-1">
        <Texto variante="tituloGrande" accessibilityRole="header">{nome || 'Você'}</Texto>
        <Tocavel accessibilityRole="button" accessibilityLabel="Editar perfil" onPress={onEditar}><View className="h-11 justify-center"><Texto variante="rotulo" tom="suave">Editar perfil</Texto></View></Tocavel>
      </View>
    </View>
  );
}
