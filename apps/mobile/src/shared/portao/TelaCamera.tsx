/** Câmera do portão em tela cheia: só a primeira leitura conta, o resto é ignorado. */
import { useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { View } from 'react-native';
import { Botao, Texto } from '@acessa-evento/ui';
import type { PropsLeitor } from './LeitorCamera';

interface Props {
  readonly Leitor: ComponentType<PropsLeitor>;
  readonly onde?: string;
  readonly status: ReactNode;
  readonly onLer: (texto: string) => void;
  readonly onVoltar: () => void;
}

export function TelaCamera({ Leitor, onde, status, onLer, onVoltar }: Props) {
  const [lido, setLido] = useState(false);
  const lerUmaVez = (texto: string) => {
    // A câmera dispara várias vezes por segundo.
    if (lido) return;
    setLido(true);
    onLer(texto);
  };
  return (
    <View className="flex-1 bg-fundo">
      <View className="gap-2 p-4 pt-12">
        <Texto variante="tituloGrande" accessibilityRole="header">Aponte para o QR</Texto>
        {onde ? <Texto variante="corpoGrande" tom="suave">{onde}</Texto> : null}
        {status}
      </View>
      <View className="mx-4 flex-1 overflow-hidden rounded-cartao">
        <Leitor onLer={lerUmaVez} />
      </View>
      <View className="p-4">
        <Botao variante="secundario" rotulo="Voltar" onPress={onVoltar} />
      </View>
    </View>
  );
}
