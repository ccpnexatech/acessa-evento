/** Quanto do evento já encheu. O número está escrito ao lado: a barra é enfeite. */
import { View } from 'react-native';

export function BarraDeVagas({ confirmados, vagas, cor }: { readonly confirmados: number; readonly vagas: number; readonly cor: string }) {
  const parte = vagas ? Math.min(100, Math.round((confirmados / vagas) * 100)) : 0;
  return (
    <View className="h-2 overflow-hidden rounded-pilula bg-borda">
      <View className="h-2 rounded-pilula" style={{ width: `${parte}%`, backgroundColor: cor }} />
    </View>
  );
}
