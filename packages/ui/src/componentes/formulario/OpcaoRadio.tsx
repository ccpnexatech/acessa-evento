/** Opção de escolha única (role radio), numa linha de bloco: o texto à esquerda e o anel à direita. Desabilitada fica suave e diz o motivo. */
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import type { NomeIcone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';

export interface PropsOpcao {
  readonly rotulo: string;
  readonly dica?: string | null;
  /** Texto à direita, como o preço. */
  readonly valor?: string;
  readonly icone?: NomeIcone;
  readonly marcado: boolean;
  readonly desabilitado?: boolean;
  /** Motivo de estar desabilitado, dito em voz e escrito na tela ("Esgotado"). */
  readonly motivo?: string;
  readonly onPress: () => void;
}

export function OpcaoRadio({ rotulo, dica, valor, icone, marcado, desabilitado = false, motivo, onPress }: PropsOpcao) {
  const { cartela, modo } = useTema();
  const nome = [rotulo, valor, desabilitado && motivo ? motivo : null].filter(Boolean).join(', ');
  const embaixo = [desabilitado ? motivo : null, dica].filter(Boolean).join('. ');
  return (
    <Tocavel accessibilityRole="radio" accessibilityState={{ checked: marcado, disabled: desabilitado }} accessibilityLabel={nome} {...(dica ? { accessibilityHint: dica } : {})} disabled={desabilitado} vibracao="selecao" onPress={onPress} style={[estilos.opcao, icone ? estilos.comIcone : null]}>
      {icone ? <View style={[estilos.circulo, { backgroundColor: cartela.marcaSuave }]}><Icone nome={icone} tamanho={22} cor={cartela.sobreMarcaSuave} /></View> : null}
      <View style={estilos.texto}>
        <Texto variante="corpoForte" tom={desabilitado ? 'suave' : 'texto'}>{rotulo}</Texto>
        {embaixo ? <Texto variante="legenda" tom="suave">{embaixo}</Texto> : null}
      </View>
      {valor ? <Texto variante="legenda" tom="suave">{valor}</Texto> : null}
      {desabilitado ? null : <View style={[estilos.anel, marcado ? { borderWidth: 9, borderColor: cartela.marca } : { borderWidth: 2, borderColor: modo === 'alto-contraste' ? cartela.texto : cartela.desligado }]} />}
    </Tocavel>
  );
}

const estilos = StyleSheet.create({
  opcao: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 11, paddingLeft: 20, paddingRight: 16 },
  comIcone: { paddingLeft: 12 },
  circulo: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  texto: { flex: 1, gap: 2 },
  anel: { width: 28, height: 28, borderRadius: 14 },
});
