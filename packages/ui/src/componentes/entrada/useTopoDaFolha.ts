/** Onde a folha começa: embaixo do desenho, ou logo abaixo do Voltar quando o teclado abre, com a rolagem de volta ao começo. */
import { useEffect, useRef } from 'react';
import type { ComponentRef } from 'react';
import { useWindowDimensions } from 'react-native';
import type { ScrollView } from 'react-native';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { useTecladoAberto } from '../estrutura/useTecladoAberto.ts';
import { LARGURA_DO_DESENHO } from './Cena.tsx';

export function useTopoDaFolha(folha: number) {
  const margens = useMargensSeguras();
  const { width: largura, height: altura } = useWindowDimensions();
  const teclado = useTecladoAberto();
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { if (teclado) rolagem.current?.scrollTo({ y: 0, animated: false }); }, [teclado]);
  return { rolagem, topo: teclado ? margens.top + 64 : Math.min((folha * largura) / LARGURA_DO_DESENHO, altura * 0.56) };
}
