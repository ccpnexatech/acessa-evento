/** Categoria e situação do evento: acontecendo agora, encerrado ou com inscrições abertas. */
import { View } from 'react-native';
import { Selo } from '@acessa-evento/ui';
import { SeloTipo } from './SeloTipo';
import { situacao } from './modelo';
import type { ResumoEvento } from './modelo';

export function SelosDoEvento({ evento, hoje }: { readonly evento: ResumoEvento; readonly hoje: string }) {
  const momento = situacao(evento, hoje);
  return (
    <View className="flex-row flex-wrap gap-2">
      {evento.tipo ? <SeloTipo tipo={evento.tipo} /> : null}
      {momento === 'agora' ? <Selo rotulo="Acontecendo agora" tom="vivo" icone="hora" /> : null}
      {momento === 'encerrado' ? <Selo rotulo="Encerrado" tom="neutro" /> : null}
      {momento === 'futuro' && evento.inscricoesAbertas ? <Selo rotulo="Inscrições abertas" tom="sucesso" icone="sucesso" /> : null}
    </View>
  );
}
