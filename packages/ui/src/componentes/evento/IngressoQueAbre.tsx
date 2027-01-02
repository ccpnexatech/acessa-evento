/** O ingresso sai do lugar dele na lista, vira e cresce até mostrar o código; ao fechar, faz o caminho de volta. */
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { DoisLados } from '../movimento/DoisLados.tsx';
import { Transita } from '../movimento/Transita.tsx';
import { Bilhete } from './Bilhete.tsx';
import type { PropsBilhete } from './Bilhete.tsx';

/** Quanto dura o caminho de volta, para a tela esperar antes de sair. */
export const TEMPO_DO_INGRESSO = 620;
/** Onde o ingresso para, abaixo dos botões do topo. */
const PARADA = 68;

interface Props {
  readonly bilhete: PropsBilhete;
  readonly aberto: boolean;
  /** Altura na tela em que o bilhete estava quando a pessoa tocou. */
  readonly deOnde?: number | undefined;
  readonly children: ReactNode;
}

export function IngressoQueAbre({ bilhete, aberto, deOnde, children }: Props) {
  const { reduzirMovimento } = useTema();
  const margens = useMargensSeguras();
  const [chegou, setChegou] = useState(reduzirMovimento);
  useEffect(() => {
    const quadro = requestAnimationFrame(() => setChegou(true));
    return () => cancelAnimationFrame(quadro);
  }, []);
  const virado = chegou && aberto;
  const saida = deOnde === undefined ? 0 : deOnde - margens.top - PARADA;
  return (
    <Transita muda={['transform']} duracao={TEMPO_DO_INGRESSO} curva="dobra" style={[estilos.frente, { transform: [{ translateY: virado ? 0 : saida }] }]}>
      <DoisLados virado={virado} duracao={680} curva="gira" frente={<Bilhete {...bilhete} recortado />} verso={children} />
    </Transita>
  );
}

const estilos = StyleSheet.create({ frente: { zIndex: 3 } });
