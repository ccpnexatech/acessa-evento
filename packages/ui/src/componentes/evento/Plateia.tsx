/** Os números que viram gente: cada lugar da plateia é uma parte das vagas. O texto ao lado diz o número; o desenho é enfeite. */
import { View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';

const LUGARES = 40;
const POR_FILA = 8;

interface Props {
  readonly confirmados: number;
  readonly vagas: number;
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
}

/** Quantos lugares acender: um só apaga quando não há ninguém, e todos só acendem quando lota. */
export function lugaresOcupados(confirmados: number, vagas: number): number {
  if (!confirmados || !vagas) return 0;
  return confirmados >= vagas ? LUGARES : Math.min(LUGARES - 1, Math.max(1, Math.round((confirmados / vagas) * LUGARES)));
}

export function Plateia({ confirmados, vagas, arte, tipo }: Props) {
  const cores = ARTES[arteDoEvento(arte, tipo)];
  const ocupados = lugaresOcupados(confirmados, vagas);
  const filas = Array.from({ length: LUGARES / POR_FILA }, (_, fila) => fila);
  return (
    <View className="gap-1" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="plateia">
      {filas.map((fila) => (
        <View key={fila} className="flex-row justify-between" style={{ marginLeft: fila % 2 ? 14 : 0, marginRight: fila % 2 ? 0 : 14 }}>
          {Array.from({ length: POR_FILA }, (_, lugar) => {
            // A plateia enche de baixo para cima, como quem senta perto do palco.
            const aceso = (filas.length - 1 - fila) * POR_FILA + lugar < ocupados;
            const cor = { backgroundColor: aceso ? cores.canhoto : cores.texto, opacity: aceso ? 1 : 0.18 };
            return (
              <View key={lugar} className="items-center">
                <View style={[{ width: 14, height: 14, borderRadius: 7 }, cor]} />
                <View style={[{ width: 28, height: 16, borderTopLeftRadius: 14, borderTopRightRadius: 14, marginTop: 2 }, cor]} />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
