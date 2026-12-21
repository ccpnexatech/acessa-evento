/** Os recursos de acessibilidade do evento como selos, lidos de uma vez pelo leitor de tela. */
import { View } from 'react-native';
import { Selo } from '@acessa-evento/ui';
import { nomesDosRecursos } from './cartaoDoEvento';
import { NOME_RECURSO_EVENTO } from './vocabularioDaInscricao';
import type { RecursoEvento } from './modelo';

export function SelosRecursos({ recursos }: { readonly recursos: readonly RecursoEvento[] }) {
  if (!recursos.length) return null;
  return (
    <View accessible accessibilityLabel={`Acessibilidade: ${nomesDosRecursos(recursos)}`} className="flex-row flex-wrap gap-2">
      {recursos.map((recurso) => <Selo key={recurso} rotulo={NOME_RECURSO_EVENTO[recurso]} />)}
    </View>
  );
}
