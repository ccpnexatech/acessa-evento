/** A fila deste aparelho: verde com tudo enviado, âmbar com fila ou sem internet. */
import { View } from 'react-native';
import { Icone, Texto, useTema } from '@acessa-evento/ui';
import { filaPendente, textoDaFila } from './fila';
import type { ConexaoDoPortao } from './fila';

interface Props {
  readonly naFila: number;
  readonly conexao: ConexaoDoPortao;
}

export function StatusDaFila({ naFila, conexao }: Props) {
  const { cartela } = useTema();
  const pendente = filaPendente(naFila, conexao);
  return (
    <View accessibilityRole="text" accessibilityLiveRegion="polite" className={`flex-row items-center gap-3 rounded-bloco p-4 ${pendente ? 'bg-aviso-suave' : 'bg-sucesso-suave'}`}>
      <Icone nome={pendente ? 'semInternet' : 'sucesso'} cor={pendente ? cartela.aviso : cartela.sucesso} tamanho={22} />
      <View className="flex-1">
        <Texto variante="corpoForte" tom={pendente ? 'aviso' : 'sucesso'}>{textoDaFila(naFila, conexao)}</Texto>
      </View>
    </View>
  );
}
