/**
 * Parágrafo de leitura: corpo grande, com tom suave opcional para texto secundário.
 */
import type { ReactNode } from 'react';
import { Texto } from './Texto.tsx';

export function Paragrafo({ children, secundario = false }: { readonly children: ReactNode; readonly secundario?: boolean }) {
  return <Texto variante="corpoGrande" tom={secundario ? 'suave' : 'texto'}>{children}</Texto>;
}
