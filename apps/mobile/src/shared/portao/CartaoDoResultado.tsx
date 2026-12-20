/** O resultado da leitura em letras grandes: cor, símbolo e texto dizem a mesma coisa. */
import { View } from 'react-native';
import { Icone, Texto, useTema } from '@acessa-evento/ui';

export type TomDaLeitura = 'sucesso' | 'aviso' | 'erro';

const CLASSE: Readonly<Record<TomDaLeitura, string>> = {
  sucesso: 'bg-sucesso-suave border-sucesso',
  aviso: 'bg-aviso-suave border-aviso',
  erro: 'bg-erro-suave border-erro',
};

interface Props {
  readonly tom: TomDaLeitura;
  readonly nome?: string | null;
  readonly categoria?: string | null;
  readonly linhas: readonly string[];
}

export function CartaoDoResultado({ tom, nome, categoria, linhas }: Props) {
  const { cartela } = useTema();
  return (
    <View className={`items-center gap-2 rounded-cartao border-[3px] p-6 ${CLASSE[tom]}`}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Icone nome={tom} tamanho={72} cor={cartela[tom]} />
      </View>
      {nome ? <Texto variante="tituloGrande" centro>{nome}</Texto> : null}
      {categoria ? <Texto variante="corpoGrande" centro>{categoria}</Texto> : null}
      {linhas.map((linha) => <Texto key={linha} variante="corpoGrande" centro>{linha}</Texto>)}
    </View>
  );
}
