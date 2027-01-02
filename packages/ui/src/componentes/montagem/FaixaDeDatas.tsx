/** Os dias de um mês numa faixa que corre para o lado. Um toque marca o começo; outro, mais adiante, marca o fim. */
import { useEffect, useRef } from 'react';
import type { ComponentRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { DataDaFaixa, LARGURA_DO_DIA } from './DataDaFaixa.tsx';
import type { DataDoMes } from './DataDaFaixa.tsx';

interface Props {
  readonly datas: readonly DataDoMes[];
  readonly inicio: string | null;
  readonly fim: string | null;
  /** A data que a faixa mostra primeiro, perto do começo. */
  readonly mostrar: string | null;
  readonly aoTocar: (dia: string) => void;
}

export function FaixaDeDatas({ datas, inicio, fim, mostrar, aoTocar }: Props) {
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const mes = datas[0]?.dia;
  useEffect(() => {
    const posicao = Math.max(0, datas.findIndex(({ dia }) => dia === mostrar));
    rolagem.current?.scrollTo({ x: Math.max(0, (posicao - 2) * LARGURA_DO_DIA), animated: false });
    // Só ao trocar de mês: tocar num dia não pode fazer a faixa pular.
  }, [mes]);
  return (
    <ScrollView ref={rolagem} horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Dia" style={estilos.faixa} contentContainerStyle={estilos.dias}>
      {datas.map((data) => <DataDaFaixa key={data.dia} {...data} inicio={inicio} fim={fim} onPress={() => aoTocar(data.dia)} />)}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({ faixa: { marginHorizontal: -20 }, dias: { paddingHorizontal: 20, paddingVertical: 2 } });
