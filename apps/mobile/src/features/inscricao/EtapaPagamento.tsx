/** Passo 3: resumo, forma de pagamento e, no cartão, o número. Ambiente de teste. */
import type { TopoDoPasso } from './topoDoPasso';
import { View } from 'react-native';
import { Bilhete, Bloco, Botao, CampoTexto, MensagemErro, OpcaoRadio, Secao, Tela } from '@acessa-evento/ui';
import { ResumoDoPedido } from './ResumoDoPedido';
import type { Metodo } from './pagamento';
import type { DetalheEvento, TipoIngresso } from './modelo';
import { bilheteDoEvento } from '../../shared/evento/bilhete';
import { reaisCurto } from '../../shared/formato';

interface Props {
  readonly topo: TopoDoPasso;
  readonly evento: DetalheEvento;
  readonly tipo: TipoIngresso | null;
  readonly recursos: number;
  readonly metodo: Metodo;
  readonly cartao: string;
  readonly erro: string | null;
  readonly enviando: boolean;
  readonly aoTrocarMetodo: (metodo: Metodo) => void;
  readonly aoDigitarCartao: (texto: string) => void;
  readonly aoPagar: () => void;
}

export function EtapaPagamento({ topo, evento, tipo, recursos, metodo, cartao, erro, enviando, aoTrocarMetodo, aoDigitarCartao, aoPagar }: Props) {
  const rotulo = metodo === 'pix' ? 'Pagar com Pix' : `Pagar ${tipo ? reaisCurto(tipo.precoCentavos) : ''}`;
  return (
    <Tela {...topo} titulo="Confirmar" rodape={<Botao rotulo={rotulo} rotuloCarregando="Processando…" carregando={enviando} onPress={aoPagar} />}>
      <MensagemErro tom="info" texto="Ambiente de teste. Nenhum dinheiro é cobrado." />
      <Bilhete {...bilheteDoEvento(evento)} />
      <Secao titulo="Como você quer pagar?"><View accessibilityRole="radiogroup" accessibilityLabel="Forma de pagamento"><Bloco>
        <OpcaoRadio rotulo="Pix" icone="pix" dica="Cai na hora" marcado={metodo === 'pix'} onPress={() => aoTrocarMetodo('pix')} />
        <OpcaoRadio rotulo="Cartão de crédito" icone="cartao" marcado={metodo === 'cartao'} onPress={() => aoTrocarMetodo('cartao')} />
      </Bloco></View></Secao>
      {metodo === 'cartao' ? (
        <CampoTexto rotulo="Número do cartão" dica="Teste: 4242 4242 4242 4242 aprova; um número terminado em 0002 é recusado." value={cartao} onChangeText={aoDigitarCartao}
          keyboardType="number-pad" autoComplete="cc-number" textContentType="creditCardNumber" maxLength={23} />
      ) : null}
      <ResumoDoPedido tipo={tipo} recursos={recursos} />
      <MensagemErro texto={erro} />
    </Tela>
  );
}
