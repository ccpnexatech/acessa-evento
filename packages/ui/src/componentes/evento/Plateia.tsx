/** Os números que viram gente: cada lugar da plateia é uma parte das vagas. O texto ao lado diz o número; o desenho é enfeite. */
import { View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { Anima } from '../movimento/Anima.tsx';
import { PessoaDaPlateia } from './PessoaDaPlateia.tsx';

const LUGARES = 40;
const POR_FILA = 8;
const FILAS = LUGARES / POR_FILA;
/** Medidas do quadro, para uma tela de 390; a plateia cresce com a largura. */
const PASSO = 47;
const LARGURA = 390;
const ALTURA = 270;

interface Props {
  readonly confirmados: number;
  /** Zero é sem limite de vagas. */
  readonly vagas: number;
  readonly largura: number;
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
}

/** Quantos lugares acender: um só apaga quando não há ninguém, e todos só acendem quando lota. */
export function lugaresOcupados(confirmados: number, vagas: number): number {
  if (!confirmados || !vagas) return 0;
  return confirmados >= vagas ? LUGARES : Math.min(LUGARES - 1, Math.max(1, Math.round((confirmados / vagas) * LUGARES)));
}

/** A plateia enche de baixo para cima e espalhada na fila, como quem chega. */
const ordemDeChegada = (fila: number, lugar: number): number => (FILAS - 1 - fila) * POR_FILA + ((lugar * 5 + fila * 3) % POR_FILA);

export function Plateia({ confirmados, vagas, largura, arte, tipo }: Props) {
  const cores = ARTES[arteDoEvento(arte, tipo)];
  // Sem limite não há o que encher: cada lugar vale uma pessoa, até a plateia inteira.
  const ocupados = vagas ? lugaresOcupados(confirmados, vagas) : Math.min(LUGARES, confirmados);
  const escala = largura / LARGURA;
  return (
    <View style={{ height: ALTURA * escala, overflow: 'hidden' }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="plateia">
      {Array.from({ length: LUGARES }, (_, indice) => {
        const [fila, lugar] = [Math.floor(indice / POR_FILA), indice % POR_FILA];
        return (
          <Anima key={indice} jeito="senta" style={{ position: 'absolute', left: (lugar * PASSO + (fila % 2 ? 26 : 2) - 8) * escala, top: fila * PASSO * escala, zIndex: fila }}>
            <PessoaDaPlateia escala={escala} cores={cores} tom={ordemDeChegada(fila, lugar) < ocupados ? (lugar + fila * 3) % 4 : null} />
          </Anima>
        );
      })}
    </View>
  );
}
