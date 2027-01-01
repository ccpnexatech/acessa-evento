/** "Chegar lá": que horas abre, onde é, por onde entrar e o botão do mapa. */
import { View } from 'react-native';
import { Botao, Icone, Texto } from '@acessa-evento/ui';
import { abrirNoMapa } from '../../shared/evento/mapa';
import type { Ingresso } from './modelo';
import { diaDaChegada, tituloDaChegada } from './momento';

export function CaminhoDoEvento({ evento, hoje }: { readonly evento: Ingresso['evento']; readonly hoje: string }) {
  const [lugar = evento.local, ...resto] = evento.local.split(', ');
  const endereco = evento.endereco ?? resto.join(', ');
  return (
    <View className="flex-1 justify-between gap-5">
      <View>
        <Texto variante="display" accessibilityRole="header">{tituloDaChegada(evento, hoje)}</Texto>
        {evento.abre ? <Texto tom="suave">{diaDaChegada(evento, hoje)}</Texto> : null}
        <View className="mt-5 gap-3">
          <View accessible className="flex-row gap-2">
            <Icone nome="local" tamanho={21} />
            <View className="flex-1"><Texto variante="legenda" peso="500">{lugar}</Texto>{endereco ? <Texto variante="legenda" tom="suave">{endereco}</Texto> : null}</View>
          </View>
          {evento.portao ? <PorOndeEntrar portao={evento.portao} /> : null}
        </View>
      </View>
      <Botao rotulo="Como chegar" dica="Abre o mapa" onPress={() => abrirNoMapa(lugar, endereco)} />
    </View>
  );
}

export const PorOndeEntrar = ({ portao }: { readonly portao: string }) => (
  <View accessible className="flex-row items-center gap-2"><Icone nome="portao" tamanho={21} /><View className="shrink"><Texto variante="legenda" peso="500">{portao}</Texto></View></View>
);
