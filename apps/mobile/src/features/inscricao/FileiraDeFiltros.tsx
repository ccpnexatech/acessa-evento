/** Uma fileira de filtros com o nome em cima: as opções são pílulas e rolam para o lado. */
import { ScrollView, View } from 'react-native';
import { Chip, Texto } from '@acessa-evento/ui';

interface Props {
  readonly titulo: string;
  readonly opcoes: readonly { readonly valor: string; readonly rotulo: string }[];
  readonly ligadas: readonly string[];
  readonly aoTocar: (valor: string) => void;
}

export function FileiraDeFiltros({ titulo, opcoes, ligadas, aoTocar }: Props) {
  return (
    <View accessibilityLabel={titulo} className="gap-[10px]">
      <Texto variante="rotulo" tom="suave" className="px-1">{titulo}</Texto>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5">
        <View className="flex-row gap-1.5 px-5">
          {opcoes.map(({ valor, rotulo }) => <Chip key={valor} rotulo={rotulo} ligado={ligadas.includes(valor)} onMudar={() => aoTocar(valor)} />)}
        </View>
      </ScrollView>
    </View>
  );
}
