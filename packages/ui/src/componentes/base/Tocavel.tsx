/**
 * Pressable com anel de foco de 3 pt (feature 06, "Navegação por teclado e
 * switch"), ondulação nativa no Android e resposta tátil opcional.
 * Ao apertar, encolhe para 97% com a mola firme do design (ADR 0049); com
 * "reduzir movimento" ligado, não encolhe.
 * O anel usa outline, que não mexe no layout, na cor de foco da cartela.
 * Todo controle tem ao menos 48 pt de altura.
 * Todo controle tocável do app usa este componente; o lint de acessibilidade o vigia.
 */
import { useState } from 'react';
import { Pressable } from 'react-native';
import type { GestureResponderEvent, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/ProvedorKit.tsx';
import type { Vibracao } from '../../adaptadores.ts';

export interface PropsTocavel extends PressableProps {
  /** Vibração curta ao tocar. O padrão é nenhuma: só ações que mudam algo pedem. */
  readonly vibracao?: Vibracao;
}

const PressableAnimado = Animated.createAnimatedComponent(Pressable);
const MOLA_FIRME = { stiffness: 300, damping: 24 } as const;
const ESCALA_APERTADO = 0.97;
/** Todo toque tem pelo menos 48 pt de altura (ADR 0020); quem chama pode pedir mais. */
const ALVO_MINIMO: ViewStyle = { minHeight: tamanho.touchMin };

export function Tocavel({ style, onFocus, onBlur, onPress, onPressIn, onPressOut, vibracao, android_ripple, ...props }: PropsTocavel) {
  const { cartela, vibrar, reduzirMovimento } = useTema();
  const [focado, setFocado] = useState(false);
  const [apertado, setApertado] = useState(false);
  const escala = useSharedValue(1);
  const estiloDaEscala = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }));
  const anel: ViewStyle | null = focado ? { outlineWidth: 3, outlineStyle: 'solid', outlineColor: cartela.foco, outlineOffset: 2 } : null;
  const estiloProprio: StyleProp<ViewStyle> = typeof style === 'function' ? style({ pressed: apertado }) : style;
  const apertar = (valor: number) => {
    if (!reduzirMovimento) escala.value = withSpring(valor, MOLA_FIRME);
  };
  return (
    <PressableAnimado
      {...props}
      android_ripple={android_ripple ?? { color: `${cartela.marca}33`, foreground: true }}
      onPress={(evento: GestureResponderEvent) => {
        if (vibracao) vibrar(vibracao);
        onPress?.(evento);
      }}
      onPressIn={(evento: GestureResponderEvent) => {
        setApertado(true);
        apertar(ESCALA_APERTADO);
        onPressIn?.(evento);
      }}
      onPressOut={(evento: GestureResponderEvent) => {
        setApertado(false);
        apertar(1);
        onPressOut?.(evento);
      }}
      onFocus={(evento) => {
        setFocado(true);
        onFocus?.(evento);
      }}
      onBlur={(evento) => {
        setFocado(false);
        onBlur?.(evento);
      }}
      style={[ALVO_MINIMO, estiloProprio, anel, estiloDaEscala]}
    />
  );
}
