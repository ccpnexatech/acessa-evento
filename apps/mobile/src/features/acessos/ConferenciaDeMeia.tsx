/** Meia-entrada: a equipe olha o documento e marca. Nada é fotografado nem guardado. */
import { useState } from 'react';
import { View } from 'react-native';
import { Botao, MensagemErro, Texto } from '@acessa-evento/ui';
import { useLeitor } from './ProvedorLeitor';
import type { Meia } from './modelo';

type Conferencia = 'confirmada' | 'recusada';

const REGISTRO: Readonly<Record<Conferencia, string>> = {
  confirmada: 'Conferido. Ficou registrado com o seu nome.',
  recusada: 'Registrado como não apresentado. Encaminhe à organização.',
};

export function ConferenciaDeMeia({ meia }: { readonly meia: Meia }) {
  const { conferirMeia } = useLeitor();
  const [feita, setFeita] = useState<Conferencia | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const marcar = async (conferencia: Conferencia) => {
    const falha = await conferirMeia(meia.id, conferencia);
    setErro(falha);
    if (!falha) setFeita(conferencia);
  };
  return (
    <View className="gap-2 rounded-cartao border-2 border-aviso bg-aviso-suave p-4">
      <Texto variante="subtitulo" accessibilityRole="header" tom="aviso">{`Meia-entrada: conferir ${meia.documento}`}</Texto>
      {feita ? <Texto variante="corpoGrande" accessibilityLiveRegion="polite">{REGISTRO[feita]}</Texto> : (
        <>
          <Botao variante="secundario" rotulo="Conferido" onPress={() => void marcar('confirmada')} />
          <Botao variante="texto" rotulo="Não apresentou" onPress={() => void marcar('recusada')} />
        </>
      )}
      <MensagemErro texto={erro} />
    </View>
  );
}
