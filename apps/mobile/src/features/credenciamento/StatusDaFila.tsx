/** A fila de check-ins deste aparelho: verde com tudo enviado, âmbar com fila ou sem internet. */
import { View } from 'react-native';
import { Icone, Texto, useTema } from '@acessa-evento/ui';
import { useCredenciamento } from './ProvedorCredenciamento';

export function StatusDaFila() {
  const { cartela } = useTema();
  const { naFila, conexao } = useCredenciamento();
  const semInternet = conexao === 'offline';
  const texto = naFila === 0
    ? semInternet ? 'Sem internet. Nada na fila.' : 'Tudo enviado.'
    : `${naFila} na fila${semInternet ? '. Enviamos quando a internet voltar.' : '. Enviando…'}`;
  const pendente = naFila > 0 || semInternet;
  return (
    <View accessibilityRole="text" accessibilityLiveRegion="polite" className={`flex-row items-center gap-3 rounded-bloco p-4 ${pendente ? 'bg-aviso-suave' : 'bg-sucesso-suave'}`}>
      <Icone nome={pendente ? 'semInternet' : 'sucesso'} cor={pendente ? cartela.aviso : cartela.sucesso} tamanho={22} />
      <View className="flex-1">
        <Texto variante="corpoForte" tom={pendente ? 'aviso' : 'sucesso'}>{texto}</Texto>
      </View>
    </View>
  );
}
