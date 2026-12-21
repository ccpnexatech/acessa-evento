/** Uma pessoa da busca pelo nome, com a categoria da credencial. */
import { View } from 'react-native';
import { Texto, Tocavel } from '@acessa-evento/ui';
import type { Credencial } from './modelo';
import { NOME_DA_CATEGORIA } from '../../shared/portao/rotulos';

export function PessoaEncontrada({ credencial, aoEscolher }: { readonly credencial: Credencial; readonly aoEscolher: () => void }) {
  const categoria = NOME_DA_CATEGORIA[credencial.categoria] ?? credencial.categoria;
  return (
    <View className="rounded-cartao bg-superficie shadow-suave">
      <Tocavel accessibilityRole="button" accessibilityLabel={`${credencial.nome}, ${categoria}`} onPress={aoEscolher}>
        <View className="gap-1 p-4">
          <Texto variante="subtitulo">{credencial.nome}</Texto>
          <Texto variante="corpoGrande" tom="suave">{categoria}</Texto>
        </View>
      </Tocavel>
    </View>
  );
}
