/** "Marina, você vai!": a página inteira na cor do evento, com o ingresso que chega girando, inclinado no meio. Tocar no botão vira o ingresso e mostra o código (ADR 0056). */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { contraste } from '../../cor/index.ts';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Texto } from '../base/Texto.tsx';
import { BarraDeStatus, useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { CartaoQueChega } from './CartaoQueChega.tsx';
import type { PropsDoCartao } from './CartaoQueChega.tsx';
import { PecasQueVoam } from './PecasQueVoam.tsx';
import { Tunel } from './Tunel.tsx';

interface Props extends Omit<PropsDoCartao, 'atras'> {
  readonly titulo: string;
  readonly texto: string;
  readonly aoFechar: () => void;
  readonly children: ReactNode;
}

export function Conquista({ titulo, texto, aoFechar, children, ...cartao }: Props) {
  const margens = useMargensSeguras();
  const arte = ARTES[arteDoEvento(cartao.evento.arte, cartao.evento.tipo)];
  const [fundo, cor] = arte.chegada ?? [arte.canhoto, arte.sobreCanhoto];
  return (
    <View testID="conquista" className="flex-1" style={{ backgroundColor: fundo }}>
      <BarraDeStatus sobre={fundo} />
      <Tunel claro={contraste(cor, '#ffffff') > 3} apagado={cartao.virado === true} />
      <PecasQueVoam />
      <ScrollView contentContainerStyle={[estilos.rolagem, { paddingTop: margens.top + 62 }]}>
        <CartaoQueChega {...cartao} atras={fundo} />
        <Anima jeito="fala" className="items-center gap-2 px-5">
          <Texto accessibilityRole="header" variante="display" centro style={{ color: cor, fontSize: 38, lineHeight: 42 }}>{titulo}</Texto>
          <Texto accessibilityLiveRegion="polite" variante="corpoGrande" centro style={{ color: cor }}>{texto}</Texto>
        </Anima>
      </ScrollView>
      <Anima jeito="fala" className="w-full max-w-[480px] gap-2 self-center px-5" style={{ paddingBottom: Math.max(margens.bottom, 16) + 8 }}>{children}</Anima>
      <View style={[estilos.fechar, { top: margens.top + 4, right: margens.right + 20 }]}><BotaoRedondo icone="fechar" rotulo="Fechar" onPress={aoFechar} /></View>
    </View>
  );
}

const estilos = StyleSheet.create({
  rolagem: { flexGrow: 1, alignItems: 'center', gap: 64, paddingBottom: 24 },
  fechar: { position: 'absolute' },
});
