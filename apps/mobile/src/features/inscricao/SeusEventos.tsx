/**
 * Os eventos em que a pessoa já tem ingresso, no topo do Explorar: cartões
 * escuros, como o "Seu ingresso" do design, que rolam para o lado quando
 * são vários. Tocar abre a página do evento.
 */
import { ScrollView, View } from 'react-native';
import { EntradaNaLista, Texto, Titulo, Tocavel } from '@acessa-evento/ui';
import { periodoCurto } from '../../shared/formato';
import type { Ingresso } from './modelo';

type EventoDoIngresso = Ingresso['evento'];

interface Props {
  readonly eventos: readonly EventoDoIngresso[];
  readonly aoAbrir: (slug: string) => void;
}

function CartaoDoMeuEvento({ evento, aoAbrir }: { readonly evento: EventoDoIngresso; readonly aoAbrir: () => void }) {
  const quando = periodoCurto(evento.inicio, evento.fim);
  return (
    <Tocavel accessibilityRole="button" accessibilityLabel={`${evento.nome}. ${quando}. ${evento.local}`} accessibilityHint="Abre a página do evento" onPress={aoAbrir}>
      <View className="w-64 gap-1 rounded-bloco bg-texto p-5">
        <Texto variante="rotulo" tom="fundo">{quando}</Texto>
        <Texto variante="titulo" tom="fundo">{evento.nome}</Texto>
        <Texto variante="legenda" tom="fundo">{evento.local}</Texto>
      </View>
    </Tocavel>
  );
}

export function SeusEventos({ eventos, aoAbrir }: Props) {
  if (!eventos.length) return null;
  return (
    <View className="gap-3">
      <Titulo nivel="secao">{eventos.length === 1 ? 'Seu evento' : `Seus eventos (${eventos.length})`}</Titulo>
      <View className="-mx-4">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-3 px-4 pb-2">
        {eventos.map((evento, indice) => (
          <EntradaNaLista key={evento.slug} indice={indice}>
            <CartaoDoMeuEvento evento={evento} aoAbrir={() => aoAbrir(evento.slug)} />
          </EntradaNaLista>
        ))}
        </View>
      </ScrollView>
      </View>
    </View>
  );
}
