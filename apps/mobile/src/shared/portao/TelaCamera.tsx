/** Câmera do portão em tela cheia: só a primeira leitura conta, o resto é ignorado. A busca pelo nome sobe por cima dela. */
import { useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { View } from 'react-native';
import { FolhaQueSobe, PaginaDaCamera } from '@acessa-evento/ui';
import { filaPendente, textoDaFila } from './fila';
import type { ConexaoDoPortao } from './fila';
import type { PropsLeitor } from './LeitorCamera';
import { jaEntraram } from './rotulos';

interface Props {
  readonly Leitor: ComponentType<PropsLeitor>;
  readonly onde: string;
  readonly entraram: number;
  readonly fila: { readonly naFila: number; readonly conexao: ConexaoDoPortao };
  readonly onLer: (texto: string) => void;
  readonly onOnde: () => void;
  readonly onVoltar: () => void;
  /** A busca pelo nome, que aparece na folha. */
  readonly busca: ReactNode;
  readonly navegacao?: ReactNode;
}

export function TelaCamera({ Leitor, onde, entraram, fila, onLer, onOnde, onVoltar, busca, navegacao }: Props) {
  const [lido, setLido] = useState(false);
  const [luz, setLuz] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const lerUmaVez = (texto: string) => {
    // A câmera dispara várias vezes por segundo, e não lê com a busca aberta.
    if (lido || buscando) return;
    setLido(true);
    onLer(texto);
  };
  return (
    <View className="flex-1">
      <PaginaDaCamera camera={<Leitor onLer={lerUmaVez} luz={luz} />} onde={onde} detalhe={jaEntraram(entraram)} aviso={filaPendente(fila.naFila, fila.conexao) ? textoDaFila(fila.naFila, fila.conexao) : null}
        luz={luz} onLuz={() => setLuz(!luz)} onOnde={onOnde} onProcurar={() => setBuscando(true)} onFechar={onVoltar} navegacao={navegacao} />
      {buscando ? <FolhaQueSobe titulo="Procurar pelo nome" onFechar={() => setBuscando(false)}>{busca}</FolhaQueSobe> : null}
    </View>
  );
}
