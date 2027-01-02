/** O pé do painel: abrir as inscrições ou, com o evento aberto, avisar o público e ver os números. */
import { View } from 'react-native';
import { Botao, MensagemErro } from '@acessa-evento/ui';

interface Props {
  readonly aberto: boolean;
  readonly erro: string | null;
  readonly onAbrir: () => void;
  readonly onIr: (tela: string) => void;
}

export function RodapeDoPainel({ aberto, erro, onAbrir, onIr }: Props) {
  return (
    <>
      <MensagemErro texto={erro} />
      {aberto ? (
        <View className="flex-row gap-2">
          <View><Botao variante="claro" rotulo="Avisar" onPress={() => onIr('avisos')} /></View>
          <View className="flex-1"><Botao rotulo="Ver os números" onPress={() => onIr('numeros')} /></View>
        </View>
      ) : <Botao rotulo="Abrir inscrições" onPress={onAbrir} />}
    </>
  );
}
