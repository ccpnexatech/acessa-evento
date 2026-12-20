/** Destaques da programação, cada um com a hora no fuso do evento e um filete da marca. */
import { View } from 'react-native';
import { Secao, Texto } from '@acessa-evento/ui';
import type { DetalheEvento } from './modelo';
import { horaDoDestaque } from './paginaDoEvento';

export function ProgramacaoDoEvento({ destaques, fuso }: Pick<DetalheEvento, 'destaques' | 'fuso'>) {
  if (!destaques.length) return null;
  return (
    <Secao titulo="Programação">
      {destaques.map((destaque) => (
        <View key={`${destaque.inicio}${destaque.titulo}`} accessible className="gap-0.5 rounded-lg border-l-4 border-marca py-1 pl-3">
          <Texto tom="suave">{horaDoDestaque(destaque.inicio, fuso)}</Texto>
          <Texto variante="corpoForte">{destaque.titulo}</Texto>
        </View>
      ))}
    </Secao>
  );
}
