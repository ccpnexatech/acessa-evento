/** Os recursos de acessibilidade da sessão em pílulas, lidos juntos pelo leitor de tela. */
import { View } from 'react-native';
import { Selo } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';
import { NOME_RECURSO } from './modelo';
import type { Recurso } from './modelo';

export const ICONE_DO_RECURSO: Readonly<Record<Recurso, NomeIcone>> = { libras: 'libras', legenda: 'legenda', audiodescricao: 'audio' };

export function SelosDeRecurso({ recursos }: { readonly recursos: readonly Recurso[] }) {
  if (!recursos.length) return null;
  return (
    <View accessible accessibilityLabel={`Recursos: ${recursos.map((recurso) => NOME_RECURSO[recurso]).join(', ')}`} className="flex-row flex-wrap gap-2">
      {recursos.map((recurso) => <Selo key={recurso} rotulo={NOME_RECURSO[recurso]} icone={ICONE_DO_RECURSO[recurso]} />)}
    </View>
  );
}
