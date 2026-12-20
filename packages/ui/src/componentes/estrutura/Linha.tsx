/**
 * Linha de lista tocável: ícone, título, descrição e seta.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export function Linha({ titulo, descricao, icone, onPress, direita, testID }: {
  readonly titulo: string;
  readonly descricao?: string;
  readonly icone?: NomeIcone;
  readonly onPress: () => void;
  readonly direita?: ReactNode;
  readonly testID?: string;
}) {
  const { cartela } = useTema();
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={titulo}
      {...(descricao ? { accessibilityHint: descricao } : {})}
      onPress={onPress}
      {...(testID ? { testID } : {})}
      style={({ pressed }) => [estilos.linha, { backgroundColor: pressed ? cartela.superficieSuave : 'transparent' }]}
    >
      {icone ? <View style={[estilos.iconeLinha, { backgroundColor: cartela.marcaSuave }]}><Icone nome={icone} cor={cartela.sobreMarcaSuave} /></View> : null}
      <View style={estilos.flex}>
        <Texto variante="corpoForte">{titulo}</Texto>
        {descricao ? <Texto variante="legenda" tom="suave">{descricao}</Texto> : null}
      </View>
      {direita ?? <Icone nome="seguir" cor={cartela.textoSuave} />}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'], minHeight: tamanho.touchLg + 8, paddingVertical: espaco['2'], paddingHorizontal: espaco['2'], borderRadius: raio.md },
  iconeLinha: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
