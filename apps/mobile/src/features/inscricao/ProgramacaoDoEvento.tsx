/** Os próximos momentos do evento: a hora à esquerda, o que é e onde (ADR 0058). */
import { View } from 'react-native';
import { Bloco, Secao, Texto } from '@acessa-evento/ui';
import type { DetalheEvento } from './modelo';
import { horaDoDestaque, ondeDoDestaque } from './paginaDoEvento';

export function ProgramacaoDoEvento({ evento }: { readonly evento: DetalheEvento }) {
  if (!evento.destaques.length) return null;
  return (
    <Secao titulo="Programação">
      <Bloco>
        {evento.destaques.map((destaque) => (
          <View key={`${destaque.inicio}${destaque.titulo}`} accessible className="flex-row gap-[14px] px-5 py-[15px]">
            <View className="w-[54px]"><Texto variante="rotulo" peso="600">{horaDoDestaque(destaque.inicio, evento.fuso)}</Texto></View>
            <View className="flex-1 gap-0.5">
              <Texto variante="rotulo">{destaque.titulo}</Texto>
              <Texto variante="legenda" tom="suave">{ondeDoDestaque(destaque, evento)}</Texto>
            </View>
          </View>
        ))}
      </Bloco>
    </Secao>
  );
}
