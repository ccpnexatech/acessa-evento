/**
 * Caixa de marcar (role checkbox), com rótulo, dica e erro em texto.
 * Marcar fecha o teclado: a pessoa já acabou de escrever, e o botão principal volta a aparecer.
 */
import type { ReactNode } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { espaco, tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/contexto.ts';
import { Icone } from '../base/Icone.tsx';
import { Texto } from '../base/Texto.tsx';
import { Tocavel } from '../base/Tocavel.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { MensagemErro } from './MensagemErro.tsx';

export function CaixaMarcar({ rotulo, dica, marcado, onMudar, erro, extra }: {
  readonly rotulo: string;
  readonly dica?: string;
  readonly marcado: boolean;
  readonly onMudar: (marcado: boolean) => void;
  readonly erro?: string | null;
  /** Conteúdo fora da área de toque da caixa (links dos termos, relatório U1). */
  readonly extra?: ReactNode;
}) {
  const { cartela } = useTema();
  return (
    <View style={estilos.campo}>
      <Tocavel
        accessibilityRole="checkbox"
        accessibilityState={{ checked: marcado }}
        accessibilityLabel={rotulo}
        {...(dica ? { accessibilityHint: dica } : {})}
        vibracao="selecao"
        onPress={() => { Keyboard.dismiss(); onMudar(!marcado); }}
        style={estilos.marcar}
      >
        <View style={[estilos.caixa, { borderColor: erro ? cartela.erro : marcado ? cartela.marca : cartela.bordaControle, backgroundColor: marcado ? cartela.marca : cartela.superficie }]}>
          {marcado ? <Anima jeito="marca"><Icone nome="certo" tamanho={20} cor={cartela.sobreMarca} /></Anima> : null}
        </View>
        <View style={estilos.flex}>
          <Texto variante="corpoForte">{rotulo}</Texto>
          {dica ? <Texto variante="legenda" tom="suave">{dica}</Texto> : null}
        </View>
      </Tocavel>
      {extra}
      <MensagemErro texto={erro ?? null} />
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  campo: { gap: espaco['1'] },
  marcar: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco['3'], minHeight: tamanho.touchMin, paddingVertical: espaco['2'] },
  caixa: { width: 28, height: 28, borderWidth: 2, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
});
