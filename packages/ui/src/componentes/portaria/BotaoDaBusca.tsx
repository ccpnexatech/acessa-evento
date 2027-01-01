/** "Procurar pelo nome", flutuando sobre a câmera. */
import { StyleSheet } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export function BotaoDaBusca({ onPress }: { readonly onPress: () => void }) {
  const { cartela } = useTema();
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel="Procurar pelo nome" vibracao="leve" onPress={onPress} style={[estilos.botao, { backgroundColor: cartela.superficie }]}>
      <Icone nome="buscar" tamanho={22} cor={cartela.texto} />
      <Texto variante="subtitulo">Procurar pelo nome</Texto>
    </Tocavel>
  );
}

const estilos = StyleSheet.create({ botao: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 26, borderRadius: 28 } });
