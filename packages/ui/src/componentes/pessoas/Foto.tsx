/**
 * Foto curada: proporção fixa, cantos do kit, descrição obrigatória e nada escrito por cima.
 */
import { Image } from 'react-native';
import { useTema } from '../../tema/ProvedorKit.tsx';

export function Foto({ uri, descricao, proporcao = 16 / 9 }: { readonly uri: string; readonly descricao: string; readonly proporcao?: number }) {
  const { cartela } = useTema();
  return (
    <Image
      source={{ uri }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={descricao}
      resizeMode="cover"
      style={{ width: '100%', aspectRatio: proporcao, borderRadius: 20, backgroundColor: cartela.superficieSuave }}
    />
  );
}
