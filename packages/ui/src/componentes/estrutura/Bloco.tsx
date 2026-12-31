/** Lista num bloco branco só, com um fio entre as linhas: o jeito do Picote de agrupar (ADR 0056). */
import { Children, Fragment } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Divisor } from './Divisor.tsx';

export function Bloco({ children, testID }: { readonly children: ReactNode; readonly testID?: string }) {
  const { cartela, modo } = useTema();
  const linhas = Children.toArray(children);
  return (
    <View {...(testID ? { testID } : {})} className="rounded-bloco bg-superficie overflow-hidden px-2 py-1" style={modo === 'alto-contraste' ? { borderWidth: 2, borderColor: cartela.texto } : null}>
      {linhas.map((linha, indice) => <Fragment key={indice}>{indice ? <Divisor /> : null}{linha}</Fragment>)}
    </View>
  );
}
