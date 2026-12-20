/** Um bloco da agenda ("Agora", "A seguir", "Mais tarde"): o título e as sessões num cartão branco, separadas por linha fina. */
import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { EntradaNaLista, Texto } from '@acessa-evento/ui';

interface Props {
  readonly titulo: string;
  readonly total: number;
  readonly children: readonly ReactNode[];
}

const contagem = (total: number) => (total === 1 ? '1 sessão' : `${total} sessões`);

export function SecaoDeSessoes({ titulo, total, children }: Props) {
  return (
    <View className="gap-3">
      <View className="flex-row items-baseline justify-between" accessible accessibilityRole="header" accessibilityLabel={`${titulo} · ${contagem(total)}`}>
        <Texto variante="titulo">{titulo}</Texto>
        <Texto variante="rotulo" tom="suave">{contagem(total)}</Texto>
      </View>
      <View className="rounded-bloco bg-superficie py-1 shadow-cartao">
        {children.map((filho, indice) => (
          <Fragment key={indice}>
            {indice ? <View className="mx-4 h-px bg-borda" /> : null}
            <EntradaNaLista indice={indice}>{filho}</EntradaNaLista>
          </Fragment>
        ))}
      </View>
    </View>
  );
}
