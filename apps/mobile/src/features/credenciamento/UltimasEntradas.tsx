/** As últimas entradas do evento, numa lista em cartão: rosto, nome, tipo e a hora em que entrou. */
import { Fragment } from 'react';
import { View } from 'react-native';
import { Avatar, Texto, Titulo } from '@acessa-evento/ui';
import { horaCurta } from '../../shared/formato';
import type { EntradaRecente } from './entradas';

export function UltimasEntradas({ entradas }: { readonly entradas: readonly EntradaRecente[] }) {
  if (!entradas.length) return null;
  return (
    <View className="gap-3">
      <Titulo nivel="secao">Últimas entradas</Titulo>
      <View className="rounded-bloco bg-superficie py-1 shadow-cartao">
        {entradas.map((entrada, indice) => (
          <Fragment key={entrada.ingressoId}>
            {indice ? <View className="mx-4 h-px bg-borda" /> : null}
            <View accessible className="flex-row items-center gap-3 px-4 py-3">
              <Avatar nome={entrada.nome} tamanho={40} />
              <View className="flex-1">
                <Texto variante="corpoForte">{entrada.nome}</Texto>
                <Texto variante="legenda" tom="suave">{`${entrada.tipo} · ${entrada.portao}`}</Texto>
              </View>
              <Texto variante="rotulo" tom="suave">{horaCurta(entrada.em)}</Texto>
            </View>
          </Fragment>
        ))}
      </View>
    </View>
  );
}
