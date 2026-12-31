/** "Você vai!": a página inteira na cor do evento, com o ingresso inclinado no meio. Participar é uma conquista (ADR 0056). */
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Bilhete } from './Bilhete.tsx';
import type { PropsBilhete } from './Bilhete.tsx';

interface Props {
  readonly titulo: string;
  readonly texto: string;
  readonly bilhete: PropsBilhete;
  readonly children: ReactNode;
}

export function Conquista({ titulo, texto, bilhete, children }: Props) {
  const { reduzirMovimento } = useTema();
  const margens = useMargensSeguras();
  const arte = ARTES[arteDoEvento(bilhete.arte, bilhete.tipo)];
  return (
    <View testID="conquista" className="flex-1" style={{ backgroundColor: arte.canhoto, paddingTop: margens.top, paddingBottom: margens.bottom + 16 }}>
      <ScrollView contentContainerClassName="grow items-center justify-center gap-10 px-6 py-10">
        <Animated.View entering={reduzirMovimento ? undefined : ZoomIn.springify().damping(14)} style={{ width: '100%', maxWidth: 420, transform: [{ rotate: '-6deg' }] }}>
          <Bilhete {...bilhete} />
        </Animated.View>
        <View className="items-center gap-2">
          <Texto accessibilityRole="header" variante="display" centro style={{ color: arte.sobreCanhoto }}>{titulo}</Texto>
          <Texto variante="corpoGrande" centro style={{ color: arte.sobreCanhoto }}>{texto}</Texto>
        </View>
      </ScrollView>
      <View className="w-full max-w-[480px] gap-2 self-center px-5">{children}</View>
    </View>
  );
}
