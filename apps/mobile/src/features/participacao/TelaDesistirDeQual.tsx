/** "De qual você quer desistir?": os ingressos que ainda vão acontecer. */
import { View } from 'react-native';
import { Bloco, Icone, Miniatura, Paragrafo, Tela, Texto, Tocavel } from '@acessa-evento/ui';
import { periodo } from '../../shared/formato';
import type { EventoDesenhavel } from '../../shared/evento/bilhete';

type Evento = EventoDesenhavel & { readonly slug: string };
interface Props { readonly eventos: readonly Evento[]; readonly onEscolher: (slug: string) => void; readonly onVoltar: () => void }

export function TelaDesistirDeQual({ eventos, onEscolher, onVoltar }: Props) {
  return (
    <Tela titulo="De qual você quer desistir?" texto="A vaga passa para outra pessoa na hora." voltar={onVoltar}>
      {eventos.length ? (
        <Bloco>{eventos.map(({ slug, nome, inicio, fim, arte, tipo }) => (
          <Tocavel firme key={slug} accessibilityRole="button" accessibilityLabel={`${nome}, ${periodo(inicio, fim)}`} onPress={() => onEscolher(slug)}>
            <View className="min-h-[82px] flex-row items-center gap-[14px] px-[14px] py-3">
              <Miniatura arte={arte} tipo={tipo} />
              <View className="flex-1 gap-0.5"><Texto variante="corpoForte">{nome}</Texto><Texto variante="legenda" tom="suave">{periodo(inicio, fim)}</Texto></View>
              <Icone nome="seguir" tamanho={18} traco={2} />
            </View>
          </Tocavel>
        ))}</Bloco>
      ) : <Paragrafo secundario>Você não tem ingresso para os próximos dias.</Paragrafo>}
    </Tela>
  );
}
