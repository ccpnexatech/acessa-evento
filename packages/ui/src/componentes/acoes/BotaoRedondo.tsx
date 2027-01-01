/** Ação só com ícone num círculo de 48 pt. O nome vai para o leitor de tela; `ligado` enche o desenho e vira estado de alternar. */
import { StyleSheet } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

interface Props {
  readonly icone: NomeIcone;
  readonly rotulo: string;
  readonly onPress: () => void;
  readonly ligado?: boolean;
  readonly testID?: string;
}

export function BotaoRedondo({ icone, rotulo, onPress, ligado, testID }: Props) {
  const { cartela, modo } = useTema();
  const alternar = ligado === undefined ? { accessibilityRole: 'button' as const } : { accessibilityRole: 'togglebutton' as const, accessibilityState: { checked: ligado } };
  return (
    <Tocavel {...alternar} accessibilityLabel={rotulo} vibracao="leve" onPress={onPress} {...(testID ? { testID } : {})}
      style={[estilos.botao, { backgroundColor: cartela.superficie }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
      <Icone nome={icone === 'salvar' && ligado ? 'salvo' : icone} tamanho={23} traco={2} />
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  botao: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(20, 20, 30, 0.08)' },
});
