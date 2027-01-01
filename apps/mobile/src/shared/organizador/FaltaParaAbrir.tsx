/** O que um evento precisa antes de abrir: cada linha mostra o que já tem e leva para mudar (ADR 0058). */
import { View } from 'react-native';
import { Bloco, Icone, Secao, Texto, Tocavel, useTema } from '@acessa-evento/ui';

export interface ItemParaAbrir { readonly id: string; readonly titulo: string; readonly valor: string | null }

export function FaltaParaAbrir({ itens, onAbrir }: { readonly itens: readonly ItemParaAbrir[]; readonly onAbrir: (id: string) => void }) {
  const { cartela } = useTema();
  return (
    <Secao titulo={itens.every((item) => item.valor) ? 'O principal' : 'Falta para abrir'}>
      <Bloco>
        {itens.map(({ id, titulo, valor }) => (
          <Tocavel key={id} accessibilityRole="button" accessibilityLabel={[titulo, valor ?? 'falta escolher'].join(', ')} onPress={() => onAbrir(id)}>
            <View className="min-h-[62px] flex-row items-center gap-[13px] py-3 pl-[14px] pr-[18px]">
              <View className={`h-[38px] w-[38px] items-center justify-center rounded-pilula ${valor ? 'bg-marca' : 'bg-marca-suave'}`}><Icone nome={valor ? 'certo' : 'mais'} tamanho={19} cor={valor ? cartela.sobreMarca : cartela.texto} /></View>
              <View className="flex-1"><Texto variante="corpoForte">{titulo}</Texto>{valor ? <Texto variante="legenda" tom="suave">{valor}</Texto> : null}</View>
              <Texto variante="legenda" peso="500" tom="suave">{valor ? 'Mudar' : 'Escolher'}</Texto>
            </View>
          </Tocavel>
        ))}
      </Bloco>
    </Secao>
  );
}
