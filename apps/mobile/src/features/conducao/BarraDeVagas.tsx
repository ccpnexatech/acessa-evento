/** Quanto do evento já encheu. O número está escrito ao lado: a barra é enfeite. */
import { View } from 'react-native';

export function BarraDeVagas({ confirmados, vagas }: { readonly confirmados: number; readonly vagas: number }) {
  const parte = vagas ? Math.min(100, Math.round((confirmados / vagas) * 100)) : 0;
  return (
    <View className="h-2 overflow-hidden rounded-pilula bg-superficie-suave">
      <View className="h-2 rounded-pilula bg-destaque" style={{ width: `${parte}%` }} />
    </View>
  );
}
