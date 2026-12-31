/**
 * O evento na lista é o próprio ingresso, com a arte dele (ADR 0056). Embaixo
 * só aparece o que muda a decisão: já acabou, lotou, mudou de dia. Quem usa
 * letra grande recebe nome, dia e lugar também em texto, fora do desenho.
 */
import { useWindowDimensions, View } from 'react-native';
import { Bilhete, Foto, Texto, Tocavel } from '@acessa-evento/ui';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { periodoCurto } from '../../shared/formato';
import { rotuloDoCartao } from './cartaoDoEvento';
import { capaDoEvento, situacao } from './modelo';
import type { ResumoEvento } from './modelo';
import { SelosDoEvento } from './SelosDoEvento';

const LETRA_GRANDE = 1.3;

interface Props {
  readonly evento: ResumoEvento;
  readonly hoje: string;
  readonly destaque?: boolean;
  readonly selecionado?: boolean;
  readonly onAbrir: () => void;
}

export function CartaoEvento({ evento, hoje, destaque = false, selecionado = false, onAbrir }: Props) {
  const { fontScale } = useWindowDimensions();
  const capa = destaque ? capaDoEvento(evento) : null;
  return (
    <View className={situacao(evento, hoje) === 'encerrado' ? 'opacity-70' : ''}>
      <Tocavel accessibilityRole="button" accessibilityLabel={rotuloDoCartao(evento, hoje)} accessibilityHint="Abre a página do evento" accessibilityState={{ selected: selecionado }} onPress={onAbrir}>
        <View className={`gap-2 rounded-cartao ${selecionado ? 'border-2 border-marca p-1' : ''}`} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Bilhete {...bilheteDoEvento(evento, hoje)} />
          {fontScale > LETRA_GRANDE ? <><Texto variante="titulo">{evento.nome}</Texto><Texto tom="suave">{`${periodoCurto(evento.inicio, evento.fim)}, ${evento.local}`}</Texto></> : null}
          <SelosDoEvento evento={evento} hoje={hoje} />
          {capa ? <Foto uri={capa.uri} descricao={capa.descricao} proporcao={16 / 9} /> : null}
        </View>
      </Tocavel>
    </View>
  );
}
