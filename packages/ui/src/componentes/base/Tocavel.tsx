/**
 * Pressable com anel de foco de 3 pt (feature 06, "Navegação por teclado e
 * switch"), ondulação nativa no Android e resposta tátil opcional.
 * O anel usa outline, que não mexe no layout, na cor de foco da cartela.
 * Todo controle tocável do app usa este componente; o lint de acessibilidade o vigia.
 */
import { useState } from 'react';
import { Pressable } from 'react-native';
import type { GestureResponderEvent, PressableProps, PressableStateCallbackType, StyleProp, ViewStyle } from 'react-native';
import { useTema } from '../../tema/ProvedorKit.tsx';
import type { Vibracao } from '../../adaptadores.ts';

export interface PropsTocavel extends PressableProps {
  /** Vibração curta ao tocar. O padrão é nenhuma: só ações que mudam algo pedem. */
  readonly vibracao?: Vibracao;
}

export function Tocavel({ style, onFocus, onBlur, onPress, vibracao, android_ripple, ...props }: PropsTocavel) {
  const { cartela, vibrar } = useTema();
  const [focado, setFocado] = useState(false);
  const anel: ViewStyle | null = focado ? { outlineWidth: 3, outlineStyle: 'solid', outlineColor: cartela.foco, outlineOffset: 2 } : null;
  return (
    <Pressable
      {...props}
      android_ripple={android_ripple ?? { color: `${cartela.marca}33`, foreground: true }}
      onPress={(e: GestureResponderEvent) => {
        if (vibracao) vibrar(vibracao);
        onPress?.(e);
      }}
      onFocus={(e) => {
        setFocado(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocado(false);
        onBlur?.(e);
      }}
      style={(estado: PressableStateCallbackType): StyleProp<ViewStyle> => [typeof style === 'function' ? style(estado) : style, anel]}
    />
  );
}
