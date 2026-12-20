/** Antes da primeira lista: o portão precisa de internet uma vez, depois funciona sem conexão. */
import { View } from 'react-native';
import { Botao, Carregando, MensagemErro, Paragrafo, Tela } from '@acessa-evento/ui';
import { Xilo } from '../xilo/Xilo';

interface Props {
  readonly titulo: string;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly onBaixar: () => void;
  readonly onSair: () => void;
}

export function TelaSemLista({ titulo, carregando, erro, onBaixar, onSair }: Props) {
  return (
    <Tela titulo={titulo} voltar={onSair}>
      {carregando ? <Carregando rotulo="Baixando a lista do evento" /> : null}
      <MensagemErro texto={erro} />
      {carregando ? null : (
        <>
          <View className="items-center"><Xilo nome="semInternet" largura={200} decorativa /></View>
          <Paragrafo>Precisamos de internet uma vez para baixar a lista do evento. Depois, o leitor funciona sem conexão.</Paragrafo>
          <Botao rotulo="Baixar a lista" onPress={onBaixar} />
        </>
      )}
    </Tela>
  );
}
