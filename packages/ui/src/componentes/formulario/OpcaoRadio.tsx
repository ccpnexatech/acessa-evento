/**
 * Opção de escolha única (role radio). Desabilitada aparece riscada e com o motivo escrito.
 */
import { StyleSheet, View } from 'react-native';
import { espaco, raio, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export interface PropsOpcao {
  readonly rotulo: string;
  readonly dica?: string | null;
  /** Texto à direita, como o preço. */
  readonly valor?: string;
  readonly marcado: boolean;
  readonly desabilitado?: boolean;
  /** Motivo de estar desabilitado, dito em voz e escrito na tela ("Esgotado"). */
  readonly motivo?: string;
  readonly onPress: () => void;
}

/** Uma opção de escolha única (role radio). Desabilitada aparece riscada e com o motivo escrito. */
export function OpcaoRadio({ rotulo, dica, valor, marcado, desabilitado = false, motivo, onPress }: PropsOpcao) {
  const { cartela } = useTema();
  const nome = [rotulo, valor, desabilitado && motivo ? motivo : null].filter(Boolean).join(', ');
  const riscado = desabilitado ? ({ textDecorationLine: 'line-through' } as const) : null;
  return (
    <Tocavel
      accessibilityRole="radio"
      accessibilityState={{ checked: marcado, disabled: desabilitado }}
      accessibilityLabel={nome}
      {...(dica ? { accessibilityHint: dica } : {})}
      disabled={desabilitado}
      vibracao="selecao"
      onPress={onPress}
      style={[
        estilos.opcao,
        { borderColor: marcado ? cartela.marca : cartela.bordaControle, backgroundColor: desabilitado ? cartela.superficieSuave : marcado ? cartela.marcaClara : cartela.superficie },
      ]}
    >
      <View style={[estilos.bolinha, { borderColor: marcado ? cartela.marca : cartela.bordaControle }]}>
        {marcado ? <View style={[estilos.miolo, { backgroundColor: cartela.marca }]} /> : null}
      </View>
      <View style={estilos.flex}>
        <Texto variante="subtitulo" tom={desabilitado ? 'suave' : 'texto'} style={riscado}>{rotulo}</Texto>
        {dica ? <Texto tom="suave">{dica}</Texto> : null}
        {desabilitado && motivo ? <Texto variante="corpoForte">{motivo}</Texto> : null}
      </View>
      {valor ? <Texto variante="subtitulo" tom={desabilitado ? 'suave' : 'texto'} style={riscado}>{valor}</Texto> : null}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: espaco['3'], minHeight: tamanho.touchLg, padding: espaco['4'], borderWidth: 2, borderRadius: raio.md },
  bolinha: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  miolo: { width: 12, height: 12, borderRadius: 6 },
});
