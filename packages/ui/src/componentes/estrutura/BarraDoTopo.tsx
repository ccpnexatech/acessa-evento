/** Botões que flutuam no topo da tela: Voltar (ou Fechar) sempre no canto superior esquerdo, dizendo o nome ao leitor de tela, e as ações à direita. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Esmaecer } from './Esmaecer.tsx';
import { useMargensSeguras } from './MargensSeguras.tsx';

interface Props {
  readonly voltar?: (() => void) | undefined;
  readonly rotuloVoltar: string;
  readonly acao?: ReactNode;
  /** Ocupa o espaço depois do Voltar: o campo da busca. */
  readonly centro?: ReactNode;
  /** Sobre uma arte de ponta a ponta não há faixa: a arte aparece inteira. */
  readonly semFaixa?: boolean;
}

export function BarraDoTopo({ voltar, rotuloVoltar, acao, centro, semFaixa = false }: Props) {
  const margens = useMargensSeguras();
  return (
    <>
      {semFaixa ? null : <Esmaecer lado="topo" altura={margens.top + 10} />}
      <View pointerEvents="box-none" style={[estilos.barra, { top: margens.top + 4, left: margens.left + 20, right: margens.right + 20 }]}>
        {voltar ? <BotaoRedondo icone={rotuloVoltar.startsWith('Fechar') ? 'fechar' : 'voltar'} rotulo={rotuloVoltar} onPress={voltar} testID="tela-voltar" /> : null}
        <View pointerEvents="box-none" style={estilos.centro}>{centro}</View>
        {acao ? <View style={estilos.acoes}>{acao}</View> : null}
      </View>
    </>
  );
}

const estilos = StyleSheet.create({
  barra: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  centro: { flex: 1 },
  acoes: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
