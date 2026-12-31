/** Salvar e compartilhar, no canto do topo da página do evento. */
import { View } from 'react-native';
import { BotaoRedondo } from '@acessa-evento/ui';

interface Props {
  readonly salvo: boolean;
  readonly onSalvar?: () => void;
  readonly onCompartilhar?: () => void;
}

export function AcoesDoTopo({ salvo, onSalvar, onCompartilhar }: Props) {
  return (
    <View className="flex-row gap-2 pr-2">
      {onCompartilhar ? <BotaoRedondo icone="compartilhar" rotulo="Compartilhar o evento" onPress={onCompartilhar} /> : null}
      {onSalvar ? <BotaoRedondo icone={salvo ? 'salvo' : 'salvar'} rotulo="Salvar" ligado={salvo} onPress={onSalvar} /> : null}
    </View>
  );
}
