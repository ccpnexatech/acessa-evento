/** Busca por nome, cidade ou assunto, categorias numa faixa que rola e a acessibilidade em outra. */
import { ScrollView, View } from 'react-native';
import { CampoBusca, Chip } from '@acessa-evento/ui';
import { FILTROS_RECURSO, TIPOS_EVENTO } from './modelo';
import type { RecursoEvento, TipoEvento } from './modelo';

interface Props {
  readonly texto: string;
  readonly tipo: TipoEvento | undefined;
  readonly recurso: RecursoEvento | undefined;
  readonly aoBuscar: (texto: string) => void;
  readonly aoEscolherTipo: (tipo: TipoEvento | undefined) => void;
  readonly aoEscolherRecurso: (recurso: RecursoEvento | undefined) => void;
}

export function FiltrosDaVitrine({ texto, tipo, recurso, aoBuscar, aoEscolherTipo, aoEscolherRecurso }: Props) {
  return (
    <>
      <CampoBusca rotulo="Buscar eventos" placeholder="Nome, cidade ou assunto" value={texto} onChangeText={aoBuscar} autoCorrect={false} />
      <View accessibilityLabel="Categorias" className="-mx-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2 px-4">
            {TIPOS_EVENTO.map((opcao) => (
              <Chip key={opcao.valor} rotulo={opcao.rotulo} icone={opcao.icone} ligado={tipo === opcao.valor} onMudar={(ligado) => aoEscolherTipo(ligado ? opcao.valor : undefined)} />
            ))}
          </View>
        </ScrollView>
      </View>
      <View accessibilityLabel="Acessibilidade" className="-mx-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2 px-4">
            {FILTROS_RECURSO.map((filtro) => (
              <Chip key={filtro.valor} rotulo={filtro.rotulo} icone={filtro.icone} ligado={recurso === filtro.valor} onMudar={(ligado) => aoEscolherRecurso(ligado ? filtro.valor : undefined)} />
            ))}
          </View>
        </ScrollView>
      </View>
    </>
  );
}
