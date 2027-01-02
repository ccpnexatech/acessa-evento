/** A peça que se mexe aceita as classes do Tailwind como qualquer outra: sem este registro, o `className` seria ignorado em silêncio. */
import { cssInterop } from 'nativewind';
import Animated from 'react-native-reanimated';

export const PecaAnimada = Animated.View;
cssInterop(PecaAnimada, { className: 'style' });
