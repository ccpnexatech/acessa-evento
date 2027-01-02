/** Os eventos a que a pessoa já foi, guardados como lembrança: muitos rolam de lado, dois dividem a linha e um ocupa a largura toda. */
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { Bilhete, CartaoDeMemoria, Texto, Titulo, Tocavel } from '@acessa-evento/ui';
import type { EventoDesenhavel } from '../../shared/evento/bilhete';
import { mesCurto } from '../../shared/evento/datas';

export type EventoGuardado = EventoDesenhavel & { readonly slug: string };

const LARGURA = 142;

export function JaFoi({ eventos, onVerTodos, onVerEventos }: { readonly eventos: readonly EventoGuardado[]; readonly onVerTodos: () => void; readonly onVerEventos: () => void }) {
  const [unico] = eventos;
  const metade = Math.min(163, Math.floor((useWindowDimensions().width - 60) / 2));
  if (!unico) {
    return (
      <View className="gap-[14px]">
        <Titulo nivel="secao">Seus eventos</Titulo>
        <View className="items-center justify-center gap-[13px] rounded-bloco border-2 border-dashed border-borda-controle px-4 py-9">
          <Texto variante="corpoGrande" tom="suave" centro>O primeiro vai ficar guardado aqui</Texto>
          <Tocavel accessibilityRole="button" accessibilityLabel="Ver eventos" vibracao="leve" onPress={onVerEventos}><View className="h-12 justify-center rounded-pilula bg-marca px-[22px]"><Texto variante="rotulo" peso="600" tom="sobreMarca">Ver eventos</Texto></View></Tocavel>
        </View>
      </View>
    );
  }
  return (
    <View className="gap-1.5">
      <View className="min-h-11 flex-row items-center justify-between">
        <Titulo nivel="secao">{eventos.length === 1 ? 'Já foi a 1 evento' : `Já foi a ${eventos.length} eventos`}</Titulo>
        {eventos.length > 2 ? <Tocavel accessibilityRole="button" accessibilityLabel="Ver todos os eventos a que você foi" onPress={onVerTodos}><View className="h-11 justify-center px-1"><Texto variante="rotulo" tom="suave">Ver todos</Texto></View></Tocavel> : null}
      </View>
      {eventos.length === 1 ? <Bilhete nome={unico.nome} onde="" arte={unico.arte} tipo={unico.tipo} canhoto={mesCurto(unico.inicio)} detalhe={unico.inicio.slice(0, 4)} descricao={`${unico.nome}, ${mesCurto(unico.inicio)} de ${unico.inicio.slice(0, 4)}`} recortado /> : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6">
          <View className="flex-row gap-3 px-6">
            {eventos.map((evento) => (
              <View key={evento.slug} accessible accessibilityRole="image" accessibilityLabel={`${evento.nome}, ${mesCurto(evento.inicio)} de ${evento.inicio.slice(0, 4)}`}>
                <CartaoDeMemoria nome={evento.nome} arte={evento.arte} tipo={evento.tipo} largura={eventos.length === 2 ? metade : LARGURA}>
                  <View className="h-[51px] items-center justify-center"><Texto variante="legenda" peso="500">{`${mesCurto(evento.inicio)} ${evento.inicio.slice(0, 4)}`}</Texto></View>
                </CartaoDeMemoria>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
