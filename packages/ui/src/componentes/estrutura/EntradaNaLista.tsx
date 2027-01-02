/** Item de lista que chega subindo de leve, como no protótipo. Só os dez primeiros se mexem: o resto já está no lugar quando a pessoa rola. */
import type { ReactNode } from 'react';
import { Anima } from '../movimento/Anima.tsx';

const ITENS_QUE_SE_MEXEM = 10;

export const EntradaNaLista = ({ indice, children }: { readonly indice: number; readonly children: ReactNode }) => (indice < ITENS_QUE_SE_MEXEM ? <Anima jeito="chega">{children}</Anima> : <>{children}</>);
