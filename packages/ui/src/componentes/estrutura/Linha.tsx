/** Linha de lista tocável: ícone, título, descrição e seta. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export function Linha({ titulo, rotulo = titulo, descricao, icone, onPress, direita, destacada = false, perigo = false, selecionada, testID }: {
  readonly titulo: string;
  /** Nome para o leitor de tela quando o título sozinho se repete na tela ("Abrir a portaria: Jornada"). */
  readonly rotulo?: string;
  readonly descricao?: string;
  readonly icone?: NomeIcone;
  readonly onPress: () => void;
  readonly direita?: ReactNode;
  /** Ícone no círculo preto: a ação nova da lista (criar, colocar). */
  readonly destacada?: boolean;
  /** Não tem volta: excluir. */
  readonly perigo?: boolean;
  /** Linha que é uma escolha: diz ao leitor de tela se está marcada. */
  readonly selecionada?: boolean;
  readonly testID?: string;
}) {
  const { cartela } = useTema();
  return (
    <Tocavel
      firme
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      {...(descricao ? { accessibilityHint: descricao } : {})}
      {...(selecionada === undefined ? {} : { accessibilityState: { selected: selecionada } })}
      onPress={onPress}
      {...(testID ? { testID } : {})}
      style={({ pressed }) => [estilos.linha, { backgroundColor: pressed ? cartela.superficieSuave : 'transparent' }]}
    >
      {icone ? <View style={[estilos.iconeLinha, { backgroundColor: perigo ? cartela.erroSuave : destacada ? cartela.marca : cartela.marcaSuave }]}><Icone nome={icone} tamanho={22} cor={perigo ? cartela.erro : destacada ? cartela.sobreMarca : cartela.sobreMarcaSuave} /></View> : null}
      <View style={[estilos.flex, icone ? null : estilos.semIcone]}>
        <Texto variante="corpoForte" tom={perigo ? 'erro' : 'texto'}>{titulo}</Texto>
        {descricao ? <Texto variante="legenda" tom="suave">{descricao}</Texto> : null}
      </View>
      {direita ?? <Icone nome="seguir" tamanho={18} traco={2} cor={cartela.textoSuave} />}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  semIcone: { paddingLeft: 8 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 13, minHeight: 66, paddingVertical: 11, paddingLeft: 12, paddingRight: 16 },
  iconeLinha: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
