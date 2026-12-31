/** O desenho da arte, do tamanho de quem o contém. É enfeite: quem usa diz o nome do evento ao lado. */
import { Image, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

export function ArteDeFundo({ imagem }: { readonly imagem: ImageSourcePropType }) {
  return (
    <View className="absolute inset-0" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image source={imagem} resizeMode="cover" style={{ width: '100%', height: '100%' }} accessible={false} />
    </View>
  );
}
