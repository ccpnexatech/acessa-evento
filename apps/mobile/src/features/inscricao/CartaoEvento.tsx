/**
 * O evento na lista é o próprio ingresso, com a arte dele (ADR 0056). Tocar
 * abre o cartão ali mesmo: do que se trata, quanto custa e o botão para ver o
 * evento (ADR 0058). Quem usa letra grande recebe o nome e o lugar também em texto.
 */
import { useWindowDimensions, View } from 'react-native';
import { Bilhete, Dobra, Texto, Tocavel, useTema } from '@acessa-evento/ui';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { rotuloDoCartao } from './cartaoDoEvento';
import type { ResumoEvento } from './modelo';
import { CortesDoCartao } from './CortesDoCartao';
import { ResumoDoCartao } from './ResumoDoCartao';

const LETRA_GRANDE = 1.3;

interface Props {
  readonly evento: ResumoEvento;
  readonly hoje: string;
  readonly aberto: boolean;
  /** A pessoa já tem o ingresso deste evento. */
  readonly vai: boolean;
  readonly selecionado?: boolean;
  readonly onAlternar: () => void;
  readonly onAbrir: () => void;
  readonly onVerIngresso: () => void;
}

export function CartaoEvento({ evento, hoje, aberto, vai, selecionado = false, onAlternar, onAbrir, onVerIngresso }: Props) {
  const { fontScale } = useWindowDimensions();
  const { cartela } = useTema();
  return (
    <View style={{ borderRadius: 24, backgroundColor: cartela.superficie, boxShadow: '0 8px 16px rgba(20, 20, 30, 0.07)' }} className={selecionado ? 'border-2 border-marca' : ''}>
      <Tocavel accessibilityRole="button" accessibilityLabel={rotuloDoCartao(evento, hoje)} accessibilityHint={aberto ? 'Fecha o resumo' : 'Mostra o resumo e o botão para ver o evento'} accessibilityState={{ expanded: aberto, selected: selecionado }} onPress={onAlternar}>
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Bilhete {...bilheteDoEvento(evento, hoje)} semSombra />
          {fontScale > LETRA_GRANDE ? <View className="gap-1 px-5 pt-4"><Texto variante="titulo">{evento.nome}</Texto><Texto tom="suave">{evento.local}</Texto></View> : null}
        </View>
      </Tocavel>
      <Dobra aberta={aberto}><ResumoDoCartao evento={evento} vai={vai} onAbrir={onAbrir} onVerIngresso={onVerIngresso} /></Dobra>
      <CortesDoCartao abertos={aberto} />
    </View>
  );
}
