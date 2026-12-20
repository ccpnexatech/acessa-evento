/**
 * Tela provisória pós-login: confirma que o acesso funciona de ponta a ponta.
 * Será substituída pela Agenda na fase 4.
 */
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { useTema } from '../../shared/tema/TemaProvider';
import { Botao, Texto } from '../../shared/ui/componentes';

interface Props {
  readonly nome?: string | null;
  readonly onSair?: () => void;
}

export function BoasVindasScreen({ nome, onSair }: Props) {
  const { cores } = useTema();
  return (
    <View style={[estilos.tela, { backgroundColor: cores.surface000 }]} testID="tela-boas-vindas">
      <Texto accessibilityRole="header" variante="display" style={{ color: cores.ink900 }}>
        {nome ? `Olá, ${nome}` : 'Acessa Evento'}
      </Texto>
      <Texto variante="corpoGrande" style={{ color: cores.ink600 }}>
        Seu ingresso, a agenda e a ajuda do evento num lugar só, com ou sem internet.
      </Texto>
      {onSair ? <Botao variante="secundario" rotulo="Sair" onPress={onSair} /> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, justifyContent: 'center', gap: espaco['3'], paddingHorizontal: espaco['4'] },
});
