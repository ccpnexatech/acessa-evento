/**
 * Pressable com anel de foco de 3 pt (feature 06, "Navegação por teclado e
 * switch"), ondulação nativa no Android e resposta tátil opcional.
 * Ao apertar, encolhe como no protótipo (useEscalaAoApertar); linha de lista não encolhe.
 * O anel usa outline, que não mexe no layout, na cor de foco da cartela.
 * Todo controle tem ao menos 48 pt de altura.
 * Todo controle tocável do app usa este componente; o lint de acessibilidade o vigia.
 */
import { useState } from 'react';
import { Pressable } from 'react-native';
import type { GestureResponderEvent, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { tamanho } from '@acessa-evento/tokens';
import { useTema } from '../../tema/contexto.ts';
import type { Vibracao } from '../../adaptadores.ts';
import { useEscalaAoApertar } from './useEscalaAoApertar.ts';

export interface PropsTocavel extends PressableProps {
  /** Vibração curta ao tocar. O padrão é nenhuma: só ações que mudam algo pedem. */
  readonly vibracao?: Vibracao;
  /** Linha de uma lista fica firme no lugar: só a cor responde ao toque. */
  readonly firme?: boolean;
}

const ANEL: ViewStyle = { outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 };
const PressableAnimado = Animated.createAnimatedComponent(Pressable);
/** Todo toque tem pelo menos 48 pt de altura (ADR 0020); quem chama pode pedir mais. */
const ALVO_MINIMO: ViewStyle = { minHeight: tamanho.touchMin };

export function Tocavel({ style, onFocus, onBlur, onPress, onPressIn, onPressOut, vibracao, firme = false, android_ripple, ...props }: PropsTocavel) {
  const { cartela, vibrar, reduzirMovimento } = useTema();
  const [focado, setFocado] = useState(false);
  const [apertado, setApertado] = useState(false);
  const { estiloDaEscala, apertar, soltar } = useEscalaAoApertar(reduzirMovimento || firme);
  const estiloProprio: StyleProp<ViewStyle> = typeof style === 'function' ? style({ pressed: apertado }) : style;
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
        apertar();
        onPressIn?.(evento);
      }}
      onPressOut={(evento: GestureResponderEvent) => {
        setApertado(false);
        soltar();
        onPressOut?.(evento);
      }}
      onFocus={(evento) => { setFocado(true); onFocus?.(evento); }}
      onBlur={(evento) => { setFocado(false); onBlur?.(evento); }}
      style={[ALVO_MINIMO, estiloProprio, focado && [ANEL, { outlineColor: cartela.foco }], estiloDaEscala]}
    />
  );
}
