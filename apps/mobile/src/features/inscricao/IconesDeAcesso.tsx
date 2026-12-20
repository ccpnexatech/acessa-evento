/** Recursos de acessibilidade do cartão como ícones: o nome de cada um está no rótulo do cartão. */
import { View } from 'react-native';
import { Icone, useTema } from '@acessa-evento/ui';
import { FILTROS_RECURSO } from './modelo';
import type { RecursoEvento } from './modelo';

export function IconesDeAcesso({ recursos }: { readonly recursos: readonly RecursoEvento[] }) {
  const { cartela } = useTema();
  if (!recursos.length) return null;
  return (
    <View className="flex-row flex-wrap gap-2">
      {FILTROS_RECURSO.filter((filtro) => recursos.includes(filtro.valor)).map((filtro) => (
        <View key={filtro.valor} className="h-8 w-8 items-center justify-center rounded-pilula bg-superficie-suave">
          <Icone nome={filtro.icone} tamanho={18} cor={cartela.marcaForte} />
        </View>
      ))}
    </View>
  );
}
