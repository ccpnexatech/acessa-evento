/** O total e o que está sendo pago, logo acima do botão. */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';
import type { TipoIngresso } from './modelo';
import { contagemDeRecursos } from './regrasDaInscricao';
import { reaisCurto } from '../../shared/formato';

export function ResumoDoPedido({ tipo, recursos }: { readonly tipo: TipoIngresso | null; readonly recursos: number }) {
  return (
    <View accessible className="gap-0.5 px-1.5">
      <View className="flex-row justify-between"><Texto variante="titulo">Total</Texto><Texto variante="titulo">{tipo ? reaisCurto(tipo.precoCentavos) : ''}</Texto></View>
      <Texto variante="legenda" tom="suave">{[tipo?.nome, recursos ? contagemDeRecursos(recursos) : null].filter(Boolean).join('. ')}</Texto>
    </View>
  );
}
