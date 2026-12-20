/** Estrela de favoritar. A marcada usa a marca forte: o âmbar sobre fundo claro não chega a 3:1 (WCAG 1.4.11). */
import { View } from 'react-native';
import { Icone, Tocavel, useTema } from '@acessa-evento/ui';

interface Props {
  readonly titulo: string;
  readonly ligado: boolean;
  readonly aoTocar: () => void;
}

export function BotaoFavorito({ titulo, ligado, aoTocar }: Props) {
  const { cartela } = useTema();
  return (
    <Tocavel accessibilityRole="togglebutton" accessibilityLabel={`Favoritar ${titulo}`} accessibilityState={{ checked: ligado }} hitSlop={8} vibracao="selecao" onPress={aoTocar}>
      <View className="h-12 w-12 items-center justify-center rounded-pilula">
        <Icone nome={ligado ? 'favoritado' : 'favorito'} tamanho={26} cor={ligado ? cartela.marcaForte : cartela.textoSuave} />
      </View>
    </Tocavel>
  );
}
