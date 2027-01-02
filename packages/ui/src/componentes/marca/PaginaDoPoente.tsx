/** A página da abertura parada: o papel em cima, o vinho embaixo, o sol no meio e a linha de furinhos. */
import { View } from 'react-native';
import { POENTE } from '../../marca.ts';
import { Alvorada } from './Alvorada.tsx';

interface Props { readonly largura: number; readonly altura: number; readonly centro: number; readonly escala: number }

export function PaginaDoPoente({ largura, altura, centro, escala }: Props) {
  const sol = 304 * escala;
  return (
    <>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: centro, backgroundColor: POENTE.papel }} />
      <Alvorada largura={largura} altura={altura} centro={centro} escala={escala} />
      <View style={{ position: 'absolute', width: sol, height: sol, borderRadius: sol / 2, left: (largura - sol) / 2, top: centro - sol / 2, backgroundColor: POENTE.sol }} />
    </>
  );
}
