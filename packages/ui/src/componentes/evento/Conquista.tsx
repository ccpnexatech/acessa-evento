/** "Marina, você vai!": a página inteira na cor do evento, com o ingresso em pé e inclinado no meio. Participar é uma conquista (ADR 0056). */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { contraste } from '../../cor/index.ts';
import { useTema } from '../../tema/contexto.ts';
import { BotaoRedondo } from '../acoes/BotaoRedondo.tsx';
import { Texto } from '../base/Texto.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { CanhotoDaPessoa } from './CanhotoDaPessoa.tsx';
import { CartaoDeMemoria } from './CartaoDeMemoria.tsx';
import { Tunel } from './Tunel.tsx';

interface Props {
  readonly titulo: string;
  readonly texto: string;
  readonly evento: { readonly nome: string; readonly arte?: string | null | undefined; readonly tipo?: string | null | undefined };
  /** Nome de quem vai e quando, escritos no canhoto branco. */
  readonly pessoa: string;
  readonly quando: string;
  readonly aoFechar: () => void;
  readonly children: ReactNode;
}

export function Conquista({ titulo, texto, evento, pessoa, quando, aoFechar, children }: Props) {
  const { reduzirMovimento } = useTema();
  const margens = useMargensSeguras();
  const arte = ARTES[arteDoEvento(evento.arte, evento.tipo)];
  const [fundo, cor] = arte.chegada ?? [arte.canhoto, arte.sobreCanhoto];
  return (
    <View testID="conquista" className="flex-1" style={{ backgroundColor: fundo }}>
      <Tunel claro={contraste(cor, '#ffffff') > 3} />
      <ScrollView contentContainerStyle={[estilos.rolagem, { paddingTop: margens.top + 62 }]}>
        <Animated.View entering={reduzirMovimento ? undefined : ZoomIn.springify().damping(14)} style={estilos.cartao}>
          <CartaoDeMemoria {...evento} largura={284} atras={fundo}><CanhotoDaPessoa pessoa={pessoa} quando={quando} /></CartaoDeMemoria>
        </Animated.View>
        <View className="items-center gap-2 px-5">
          <Texto accessibilityRole="header" variante="display" centro style={{ color: cor, fontSize: 38, lineHeight: 42 }}>{titulo}</Texto>
          <Texto variante="corpoGrande" centro style={{ color: cor }}>{texto}</Texto>
        </View>
      </ScrollView>
      <View className="w-full max-w-[480px] gap-2 self-center px-5" style={{ paddingBottom: Math.max(margens.bottom, 16) + 8 }}>{children}</View>
      <View style={[estilos.fechar, { top: margens.top + 4, right: margens.right + 20 }]}><BotaoRedondo icone="fechar" rotulo="Fechar" onPress={aoFechar} /></View>
    </View>
  );
}

const estilos = StyleSheet.create({
  rolagem: { flexGrow: 1, alignItems: 'center', gap: 64, paddingBottom: 24 },
  cartao: { transform: [{ rotate: '-7deg' }] },
  fechar: { position: 'absolute' },
});
