/**
 * Cartão do evento: capa no topo quando há foto, folhinha grande e no máximo
 * três informações (nome, quando e onde). Categoria e situação viram selos; a
 * acessibilidade vira uma fileira de ícones.
 */
import { View } from 'react-native';
import { Cartao, Foto, Texto, Tocavel } from '@acessa-evento/ui';
import { CapaDoEvento } from './CapaDoEvento';
import { Dado } from './Dado';
import { Folhinha } from './Folhinha';
import { IconesDeAcesso } from './IconesDeAcesso';
import { SelosDoEvento } from './SelosDoEvento';
import { rotuloDoCartao } from './cartaoDoEvento';
import { capaDoEvento, situacao } from './modelo';
import type { ResumoEvento } from './modelo';
import { periodoCurto } from '../../shared/formato';

interface Props {
  readonly evento: ResumoEvento;
  readonly hoje: string;
  readonly destaque?: boolean;
  readonly selecionado?: boolean;
  readonly onAbrir: () => void;
}

export function CartaoEvento({ evento, hoje, destaque = false, selecionado = false, onAbrir }: Props) {
  const capa = capaDoEvento(evento);
  const encerrado = situacao(evento, hoje) === 'encerrado';
  return (
    <View className={encerrado ? 'opacity-70' : ''}>
      <Tocavel accessibilityRole="button" accessibilityLabel={rotuloDoCartao(evento, hoje)} accessibilityHint="Abre a página do evento" accessibilityState={{ selected: selecionado }} onPress={onAbrir}>
        <Cartao destaque={destaque || selecionado}>
          <View className="gap-3" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {capa ? <Foto uri={capa.uri} descricao={capa.descricao} proporcao={destaque ? 4 / 3 : 16 / 9} /> : destaque ? <CapaDoEvento /> : null}
            <View className="flex-row gap-3">
              <Folhinha inicio={evento.inicio} />
              <View className="flex-1 gap-2">
                <SelosDoEvento evento={evento} hoje={hoje} />
                <Texto variante={destaque ? 'tituloGrande' : 'titulo'}>{evento.nome}</Texto>
                <Dado icone="agenda">{periodoCurto(evento.inicio, evento.fim)}</Dado>
                <Dado icone="local">{evento.local}</Dado>
              </View>
            </View>
            <IconesDeAcesso recursos={evento.recursosOferecidos} />
          </View>
        </Cartao>
      </Tocavel>
    </View>
  );
}
