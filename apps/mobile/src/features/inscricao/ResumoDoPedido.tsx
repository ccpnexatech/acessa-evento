/** O que está sendo pago, antes de pagar. */
import { View } from 'react-native';
import { Texto } from '@acessa-evento/ui';
import type { TipoIngresso } from './modelo';
import { contagemDeRecursos } from './regrasDaInscricao';
import { reais } from '../../shared/formato';

export function ResumoDoPedido({ tipo, recursos }: { readonly tipo: TipoIngresso | null; readonly recursos: number }) {
  return (
    <View accessible className="gap-1 rounded-cartao bg-superficie p-4 shadow-suave">
      <Texto variante="corpoGrande" tom="suave">Resumo</Texto>
      <Texto variante="corpoGrande">{tipo ? `${tipo.nome} · ${reais(tipo.precoCentavos)}` : ''}</Texto>
      {recursos ? <Texto variante="corpoGrande" tom="suave">{contagemDeRecursos(recursos)}</Texto> : null}
    </View>
  );
}
