/**
 * Descoberta (protótipo Z1): lista de eventos com filtro de Libras.
 * Aberta sem login; a navegação chega por callback.
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { espaco, tamanho } from '@acessa-evento/tokens';
import { Carregando, Cartao, Chip, EstadoTela, Selo, Tela, Texto, Tocavel } from '@acessa-evento/ui';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiInscricao } from './api';
import type { ResumoEvento } from './modelo';
import { periodo } from '../../shared/formato';
import { SelosRecursos, Dado } from './componentes';

function CartaoEvento({ evento: e, onAbrir }: { evento: ResumoEvento; onAbrir: () => void }) {
  const quando = periodo(e.inicio, e.fim);
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={`${e.nome}. ${quando}, ${e.local}${e.inscricoesAbertas ? '. Inscrições abertas' : ''}`}
      accessibilityHint="Abre a página do evento"
      onPress={onAbrir}
      style={({ pressed }) => ({ minHeight: tamanho.touchLg, opacity: pressed ? 0.88 : 1 })}
    >
      <Cartao>
        {e.inscricoesAbertas ? <Selo rotulo="Inscrições abertas" tom="sucesso" icone="sucesso" /> : null}
        <Texto variante="titulo">{e.nome}</Texto>
        <Dado icone="agenda">{quando}</Dado>
        <Dado icone="local">{e.local}</Dado>
        <SelosRecursos recursos={e.recursosOferecidos} />
      </Cartao>
    </Tocavel>
  );
}

export function TelaEventos({ api, onAbrir }: { api: ApiInscricao; onAbrir: (slug: string) => void }) {
  const [comLibras, setComLibras] = useState(false);
  const { dados, carregando, erro, recarregar } = useCarga(() => api.eventos(comLibras ? 'libras' : undefined), [api, comLibras]);
  return (
    <Tela titulo="Eventos">
      <View accessibilityLabel="Filtros" style={estilos.filtros}>
        <Chip rotulo="Com Libras" icone="libras" ligado={comLibras} onMudar={setComLibras} />
      </View>
      {carregando ? <Carregando rotulo="Carregando eventos" /> : null}
      {erro ? <EstadoTela tipo="erro" titulo="Não deu para carregar" texto={erro} rotuloAcao="Tentar de novo" onAcao={recarregar} /> : null}
      {dados && !carregando && dados.length === 0 ? (
        <EstadoTela tipo="vazio" titulo={comLibras ? 'Nenhum evento com intérprete de Libras por enquanto.' : 'Nenhum evento publicado por enquanto.'} />
      ) : null}
      {!carregando && dados?.map((e) => <CartaoEvento key={e.id} evento={e} onAbrir={() => onAbrir(e.slug)} />)}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco['2'] },
});
