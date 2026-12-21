/** Passo 3: resumo, forma de pagamento e, no cartão, o número. Ambiente de teste. */
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Botao, CampoTexto, MensagemErro, OpcaoRadio, Tela } from '@acessa-evento/ui';
import { ResumoDoPedido } from './ResumoDoPedido';
import type { Metodo } from './pagamento';
import type { TipoIngresso } from './modelo';
import { reais } from '../../shared/formato';

interface Props {
  readonly cabecalho: ReactNode;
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

export function EtapaPagamento({ cabecalho, tipo, recursos, metodo, cartao, erro, enviando, aoTrocarMetodo, aoDigitarCartao, aoPagar }: Props) {
  const rotulo = metodo === 'pix' ? 'Gerar código Pix' : `Pagar ${tipo ? reais(tipo.precoCentavos) : ''}`;
  return (
    <Tela titulo="Pagamento" rodape={<Botao rotulo={rotulo} rotuloCarregando="Processando…" carregando={enviando} onPress={aoPagar} />}>
      {cabecalho}
      <MensagemErro tom="info" texto="Ambiente de teste. Nenhum dinheiro é cobrado." />
      <ResumoDoPedido tipo={tipo} recursos={recursos} />
      <View accessibilityRole="radiogroup" accessibilityLabel="Forma de pagamento" className="gap-2">
        <OpcaoRadio rotulo="Pix" dica="Aprovação na hora." marcado={metodo === 'pix'} onPress={() => aoTrocarMetodo('pix')} />
        <OpcaoRadio rotulo="Cartão de crédito" marcado={metodo === 'cartao'} onPress={() => aoTrocarMetodo('cartao')} />
      </View>
      {metodo === 'cartao' ? (
        <CampoTexto rotulo="Número do cartão" dica="Teste: 4242 4242 4242 4242 aprova; um número terminado em 0002 é recusado." value={cartao} onChangeText={aoDigitarCartao}
          keyboardType="number-pad" autoComplete="cc-number" textContentType="creditCardNumber" maxLength={23} />
      ) : null}
      <MensagemErro texto={erro} />
    </Tela>
  );
}
