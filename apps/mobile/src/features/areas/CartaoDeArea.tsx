/** Cartão de área: título, linhas e ações. "Atenção" usa o tom de aviso, com borda e texto, não só cor. */
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Bloco, Texto } from '@acessa-evento/ui';

interface PropsCartaoDeArea {
  readonly titulo: string;
  readonly linhas?: readonly (string | null | undefined)[];
  readonly tom?: 'neutro' | 'atencao';
  readonly children?: ReactNode;
}

export function CartaoDeArea({ titulo, linhas, tom = 'neutro', children }: PropsCartaoDeArea) {
  const conteudo = (
    <>
      <Texto variante="titulo" tom={tom === 'atencao' ? 'aviso' : 'texto'}>{titulo}</Texto>
      {(linhas ?? []).filter(Boolean).map((texto) => <Texto key={texto}>{texto}</Texto>)}
      {children}
    </>
  );
  if (tom === 'atencao') return <View className="gap-3 rounded-bloco bg-aviso-suave p-5">{conteudo}</View>;
  return <Bloco><View className="gap-3 p-5">{conteudo}</View></Bloco>;
}
