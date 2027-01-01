/** O giro de "puxar para atualizar" (ADR 0047), igual na Tela e na página com arte. Sem `aoAtualizar`, a rolagem não puxa. */
import { RefreshControl } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { useMargensSeguras } from './MargensSeguras.tsx';

export function usePuxarDaRolagem(aoAtualizar: (() => void) | undefined, atualizando: boolean) {
  const { cartela } = useTema();
  const margens = useMargensSeguras();
  if (!aoAtualizar) return {};
  return { refreshControl: <RefreshControl testID="tela-atualizar" progressViewOffset={margens.top} refreshing={atualizando} onRefresh={aoAtualizar} tintColor={cartela.marca} colors={[cartela.marca]} progressBackgroundColor={cartela.superficie} /> };
}
