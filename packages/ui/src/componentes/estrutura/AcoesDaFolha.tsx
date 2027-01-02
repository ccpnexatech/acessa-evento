/** O fim de uma folha: o erro em texto, o botão principal, tirar (em vermelho) e a saída. */
import { View } from 'react-native';
import { Botao } from '../acoes/Botao.tsx';
import { MensagemErro } from '../formulario/MensagemErro.tsx';

export interface PropsDasAcoes {
  readonly erro?: string | null;
  readonly botao?: string;
  readonly aoConfirmar?: () => void;
  /** O botão principal não se desfaz: fica vermelho. */
  readonly perigo?: boolean;
  readonly carregando?: boolean;
  readonly tirar?: string;
  readonly aoTirar?: () => void;
  readonly outro?: string;
  readonly aoOutro?: () => void;
}

export function AcoesDaFolha({ erro, botao, aoConfirmar, perigo = false, carregando = false, tirar, aoTirar, outro, aoOutro }: PropsDasAcoes) {
  if (!botao && !outro && !erro) return null;
  return (
    <View style={{ gap: 4, paddingTop: 14 }}>
      <MensagemErro texto={erro ?? null} />
      {botao && aoConfirmar ? <Botao variante={perigo ? 'perigo' : 'primario'} rotulo={botao} carregando={carregando} onPress={aoConfirmar} /> : null}
      {tirar && aoTirar ? <Botao variante="textoPerigo" rotulo={tirar} onPress={aoTirar} /> : null}
      {outro && aoOutro ? <Botao variante="texto" rotulo={outro} onPress={aoOutro} /> : null}
    </View>
  );
}
