/** Uma linha de informação com ícone em círculo, título e detalhe: "Auditório · Térreo", "Rampa pela Rua A". */
import { View } from 'react-native';
import { Icone, Texto, useTema } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';

interface Props {
  readonly icone: NomeIcone;
  readonly titulo: string;
  readonly detalhe?: string | null;
}

export function InformacaoDaSessao({ icone, titulo, detalhe }: Props) {
  const { cartela } = useTema();
  return (
    <View accessible className="flex-row items-start gap-3 px-4 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-pilula bg-marca-suave">
        <Icone nome={icone} cor={cartela.sobreMarcaSuave} />
      </View>
      <View className="flex-1 gap-0.5">
        <Texto variante="corpoForte">{titulo}</Texto>
        {detalhe ? <Texto variante="legenda" tom="suave">{detalhe}</Texto> : null}
      </View>
    </View>
  );
}
