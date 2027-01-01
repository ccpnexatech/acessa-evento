/** Liga a faixa de dias à rolagem da lista: tocar num dia leva até ele, e rolar muda o dia marcado. */
import { useRef, useState } from 'react';
import type { LayoutChangeEvent, ScrollViewInstance } from 'react-native';
import type { GrupoDoDia } from './porDia';

/** Altura da faixa presa no alto, com a área do relógio: o título do dia para logo abaixo dela. */
const FOLGA = 126;
const FAIXA_SUMIU = 150;

export function useListaPorDia(grupos: readonly GrupoDoDia[], semMovimento: boolean) {
  const referencia = useRef<ScrollViewInstance>(null);
  const posicoes = useRef(new Map<string, number>());
  const [dia, setDia] = useState<string | undefined>();
  const [presa, setPresa] = useState(false);
  const escolhido = grupos.some((grupo) => grupo.dia === dia) ? dia : grupos[0]?.dia;
  const aoRolar = (distancia: number) => {
    setPresa(distancia > FAIXA_SUMIU);
    const passados = grupos.filter((grupo) => (posicoes.current.get(grupo.dia) ?? Infinity) <= distancia + FOLGA + 60);
    setDia((passados.at(-1) ?? grupos[0])?.dia);
  };
  const irPara = (alvo: string) => {
    const altura = alvo === grupos[0]?.dia ? 0 : (posicoes.current.get(alvo) ?? 0) - FOLGA;
    referencia.current?.scrollTo({ y: Math.max(0, altura), animated: !semMovimento });
    setDia(alvo);
  };
  const medir = (alvo: string) => (evento: LayoutChangeEvent) => { posicoes.current.set(alvo, evento.nativeEvent.layout.y); };
  return { rolagem: { ref: referencia, aoRolar }, escolhido, presa, irPara, medir, aoTopo: () => referencia.current?.scrollTo({ y: 0, animated: false }) };
}
