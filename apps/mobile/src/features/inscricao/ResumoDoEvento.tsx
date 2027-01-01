/** Logo abaixo da arte: quando é, do que se trata e onde fica. Esgotado, é isso que vem primeiro. */
import { View } from 'react-native';
import { Bloco, Texto } from '@acessa-evento/ui';
import { LinhaDeInformacao } from '../../shared/evento/LinhaDeInformacao';
import { abrirNoMapa } from '../../shared/evento/mapa';
import type { DetalheEvento } from './modelo';
import { ateQuando, quandoE } from './quandoAcontece';
import { hojeEm } from './vitrine';

export function ResumoDoEvento({ evento, esgotado }: { readonly evento: DetalheEvento; readonly esgotado: boolean }) {
  const hoje = hojeEm(evento.fuso);
  const [lugar = evento.local, ...resto] = evento.local.split(', ');
  const endereco = evento.endereco ?? resto.join(', ');
  const quando = quandoE(evento, hoje);
  const ate = esgotado ? quando : ateQuando(evento, hoje);
  return (
    <>
      <View className="gap-1.5 px-1 pb-1">
        <Texto variante="chamada">{esgotado ? 'Esgotado' : quando}</Texto>
        {ate ? <Texto tom="suave">{ate}</Texto> : null}
        {evento.descricao ? <Texto variante="corpoGrande" className="mt-3">{evento.descricao}</Texto> : null}
      </View>
      <Bloco><LinhaDeInformacao titulo={lugar} texto={endereco} icone="local" dica="Abre o mapa" onPress={() => abrirNoMapa(lugar, endereco)} /></Bloco>
    </>
  );
}
