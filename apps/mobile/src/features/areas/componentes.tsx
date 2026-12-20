/** Peças só da área do organizador e do portal: montadas com o kit. */
import type { ReactNode } from 'react';
import { Cartao, Texto, useTema } from '@acessa-evento/ui';

/** Cartão de área: título, linhas e ações. "Atenção" usa o tom de aviso, com borda e texto, não só cor. */
export function CartaoDeArea({ titulo, linhas, tom = 'neutro', children }: { titulo: string; linhas?: readonly (string | null | undefined)[]; tom?: 'neutro' | 'atencao'; children?: ReactNode }) {
  const { cartela: c } = useTema();
  const atencao = tom === 'atencao';
  return (
    <Cartao style={atencao ? { backgroundColor: c.avisoSuave, borderColor: c.aviso, borderWidth: 2 } : null}>
      <Texto variante="titulo" style={atencao ? { color: c.aviso } : null}>{titulo}</Texto>
      {(linhas ?? []).filter(Boolean).map((l) => <Texto variante="corpoGrande" key={l}>{l}</Texto>)}
      {children}
    </Cartao>
  );
}
