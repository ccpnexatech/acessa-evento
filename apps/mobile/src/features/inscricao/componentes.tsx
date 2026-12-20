/**
 * Peças só da inscrição, montadas com o kit.
 */
import { StyleSheet, View } from 'react-native';
import { espaco } from '@acessa-evento/tokens';
import { Icone, Selo, Texto, useTema } from '@acessa-evento/ui';
import type { NomeIcone } from '@acessa-evento/ui';
import { NOME_RECURSO_EVENTO } from './modelo';
import type { RecursoEvento } from './modelo';

export function SelosRecursos({ recursos }: { recursos: readonly RecursoEvento[] }) {
  if (!recursos.length) return null;
  return (
    <View accessible accessibilityLabel={`Acessibilidade: ${recursos.map((r) => NOME_RECURSO_EVENTO[r]).join(', ')}`} style={estilos.selos}>
      {recursos.map((r) => <Selo key={r} rotulo={NOME_RECURSO_EVENTO[r]} />)}
    </View>
  );
}

export function Dado({ icone, children }: { icone: NomeIcone; children: string }) {
  const { cartela: c } = useTema();
  return (
    <View style={estilos.dado}>
      <Icone nome={icone} tamanho={18} cor={c.textoSuave} />
      <Texto tom="suave" style={estilos.flex}>{children}</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
  dado: { flexDirection: 'row', alignItems: 'center', gap: espaco['2'] },
});
