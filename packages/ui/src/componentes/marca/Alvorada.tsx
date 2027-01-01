/** O desenho da abertura: o sol no papel, o papel sobre o vinho e a linha de furinhos que dá nome ao app, em arco. */
import Svg, { Circle } from 'react-native-svg';
import { POENTE } from '../../marca.ts';

const FUROS = Array.from({ length: 33 }, (_, furo) => ((furo - 16) * 1.86 * Math.PI) / 180);

/** Medidas para 390 de largura; `escala` leva à tela. */
export const Alvorada = ({ largura, altura, centro, escala }: { readonly largura: number; readonly altura: number; readonly centro: number; readonly escala: number }) => (
  <Svg width={largura} height={altura} style={{ position: 'absolute', left: 0, top: 0 }}>
    <Circle cx={largura / 2} cy={centro} r={218 * escala} fill={POENTE.papel} />
    {FUROS.map((angulo) => <Circle key={angulo} cx={largura / 2 + Math.sin(angulo) * 390 * escala} cy={centro + Math.cos(angulo) * 390 * escala} r={3.6 * escala} fill={POENTE.papel} />)}
  </Svg>
);
