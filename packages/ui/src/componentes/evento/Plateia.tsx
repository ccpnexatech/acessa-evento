/** Os números que viram gente: cada lugar da plateia é uma parte das vagas. O texto ao lado diz o número; o desenho é enfeite. */
import { StyleSheet, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';

const LUGARES = 40;
const POR_FILA = 8;
/** Medidas do quadro, para uma tela de 390; a plateia cresce com a largura. */
const PASSO = 47;
const LARGURA = 390;

interface Props {
  readonly confirmados: number;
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

/** Três tons da cor do evento se alternam, para a fila parecer gente e não padrão. */
const CLARO = [0, 0.42, 0, 1] as const;

export function Plateia({ confirmados, vagas, largura, arte, tipo }: Props) {
  const { fundo, canhoto, texto } = ARTES[arteDoEvento(arte, tipo)];
  const ocupados = lugaresOcupados(confirmados, vagas);
  const escala = largura / LARGURA;
  const filas = LUGARES / POR_FILA;
  return (
    <View style={{ height: (filas * PASSO + 22) * escala, overflow: 'hidden' }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="plateia">
      {Array.from({ length: LUGARES }, (_, indice) => {
        const fila = Math.floor(indice / POR_FILA);
        const lugar = indice % POR_FILA;
        // A plateia enche de baixo para cima, como quem senta perto do palco.
        const aceso = (filas - 1 - fila) * POR_FILA + lugar < ocupados;
        const claro = aceso ? CLARO[(lugar + fila * 3) % CLARO.length] ?? 0 : 0;
        const corpo = { borderColor: fundo, backgroundColor: fundo };
        const pinta = [StyleSheet.absoluteFill, aceso ? { backgroundColor: canhoto } : { backgroundColor: texto, opacity: 0.16 }];
        const clareia = claro ? <View style={[StyleSheet.absoluteFill, { backgroundColor: '#ffffff', opacity: claro }]} /> : null;
        return (
          <View key={indice} style={[estilos.pessoa, { transform: [{ scale: escala }], left: ((fila % 2 ? 18 : -6) + lugar * PASSO) * escala, top: fila * PASSO * escala }]}>
            <View style={[estilos.cabeca, corpo]}><View style={pinta} />{clareia}</View>
            <View style={[estilos.corpo, corpo]}><View style={pinta} />{clareia}</View>
          </View>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  pessoa: { position: 'absolute', width: 48, alignItems: 'center', transformOrigin: '0 0' },
  cabeca: { width: 28, height: 28, borderRadius: 14, borderWidth: 3, zIndex: 1, overflow: 'hidden' },
  corpo: { width: 48, height: 58, marginTop: -3, borderRadius: 24, borderWidth: 3, overflow: 'hidden' },
});
