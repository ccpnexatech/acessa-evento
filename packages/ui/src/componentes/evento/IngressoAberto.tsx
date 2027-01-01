/** O ingresso em pé: a arte em cima, um corte de cada lado e, embaixo, uma parte branca com o que a tela precisa dizer. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { ArteAmpliada } from './ArteAmpliada.tsx';

interface Props {
  readonly nome?: string;
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly alturaDaArte: number;
  /** Cor atrás do ingresso, que aparece nos dois cortes. */
  readonly atras?: string;
  readonly testID?: string;
  /** Só uma faixa da arte no alto, sem os cortes: o lado do código. */
  readonly verso?: boolean;
  readonly altura?: number;
  readonly children: ReactNode;
}

export function IngressoAberto({ nome, arte, tipo, alturaDaArte, atras, testID, verso = false, altura, children }: Props) {
  const { cartela, modo } = useTema();
  const [largura, setLargura] = useState(342);
  const corte = [estilos.corte, { top: alturaDaArte - 11, backgroundColor: atras ?? cartela.fundo }];
  return (
    <View {...(testID ? { testID } : {})} onLayout={(evento) => setLargura(evento.nativeEvent.layout.width)} style={estilos.sombra}>
      <View style={[estilos.cartao, { backgroundColor: cartela.superficie, minHeight: altura }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
        <ArteAmpliada {...(nome ? { nome } : {})} arte={arte} tipo={tipo} largura={largura} altura={alturaDaArte} />
        {children}
        {verso ? null : <><View style={[corte, { left: -11 }]} /><View style={[corte, { right: -11 }]} /></>}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  sombra: { borderRadius: 30, boxShadow: '0 10px 24px rgba(20, 20, 30, 0.07)' },
  cartao: { borderRadius: 30, overflow: 'hidden' },
  corte: { position: 'absolute', width: 22, height: 22, borderRadius: 11 },
});
