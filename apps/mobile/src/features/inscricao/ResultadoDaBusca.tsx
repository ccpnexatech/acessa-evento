/** Os ingressos achados na busca; tocar abre a página do evento. */
import { View } from 'react-native';
import { Bilhete, Tocavel } from '@acessa-evento/ui';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { rotuloDoCartao } from './cartaoDoEvento';
import type { ResumoEvento } from './modelo';

export function ResultadoDaBusca({ eventos, hoje, onAbrir }: { readonly eventos: readonly ResumoEvento[]; readonly hoje: string; readonly onAbrir: (slug: string) => void }) {
  return (
    <View className="gap-[14px]">
      {eventos.map((evento) => (
        <Tocavel key={evento.id} accessibilityRole="button" accessibilityLabel={rotuloDoCartao(evento, hoje)} accessibilityHint="Abre a página do evento" onPress={() => onAbrir(evento.slug)}>
          <Bilhete {...bilheteDoEvento(evento, hoje)} />
        </Tocavel>
      ))}
    </View>
  );
}
