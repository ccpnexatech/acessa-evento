/** Dias lado a lado: em cima o mês ou "hoje", embaixo o número, com a bola preta no escolhido. A fileira rola. */
import { useEffect, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { Texto, Tocavel } from '@acessa-evento/ui';

const PASSO = 71.5;

export interface DiaDaFaixa { readonly dia: string; readonly titulo: string; readonly acima: string; readonly numero: string }

interface Props {
  readonly dias: readonly DiaDaFaixa[];
  readonly escolhido: string | undefined;
  readonly aoEscolher: (dia: string) => void;
  /** Distância entre um dia e o outro. */
  readonly passo?: number;
  /** Dentro de outra linha: sem encostar na borda da tela. */
  readonly contida?: boolean;
}

export function FaixaDeDias({ dias, escolhido, aoEscolher, passo = PASSO, contida = false }: Props) {
  const rolagem = useRef<ScrollViewInstance>(null);
  // Dentro de outra linha cabem só uns três dias: o escolhido fica logo depois do primeiro.
  const antes = contida ? 1 : 3;
  const indice = dias.findIndex((candidato) => candidato.dia === escolhido);
  const mostrar = (animated: boolean) => rolagem.current?.scrollTo({ x: Math.max(0, (indice - antes) * passo), animated });
  useEffect(() => { mostrar(true); }, [indice, antes, passo]);
  return (
    <View accessibilityLabel="Dias com evento" className={contida ? '' : '-mx-6'}>
      <ScrollView ref={rolagem} horizontal onContentSizeChange={() => mostrar(false)} showsHorizontalScrollIndicator={false}>
        <View className={contida ? 'flex-row pr-6' : 'flex-row px-[18px]'} style={{ gap: passo - 56 }}>
          {dias.map(({ dia, titulo, acima, numero }) => {
            const ativo = dia === escolhido;
            return (
              <Tocavel key={dia} accessibilityRole="tab" accessibilityLabel={titulo} accessibilityState={{ selected: ativo }} vibracao="selecao" onPress={() => aoEscolher(dia)}>
                <View className="w-14 items-center pt-1">
                  <Texto variante="legenda" tom="suave">{acima}</Texto>
                  <View className={`h-11 w-11 items-center justify-center rounded-pilula ${ativo ? 'bg-marca' : ''}`}>
                    <Texto variante="subtitulo" tom={ativo ? 'sobreMarca' : 'texto'}>{numero}</Texto>
                  </View>
                </View>
              </Tocavel>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
