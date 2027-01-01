/** O evento em pé, como lembrança: a arte alta, um corte de cada lado e a data embaixo. Serve à chegada do ingresso (grande) e a "Já foi a 12 eventos" (pequeno). */
import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { arteDoEvento, ARTES } from '../../artes/artes.ts';
import { ALTAS } from '../../artes/altas.ts';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { escalaDoNome, letraDaArte, LETRA_MAXIMA } from './NomeNaArte.tsx';

interface Props {
  readonly nome: string;
  readonly arte?: string | null | undefined;
  readonly tipo?: string | null | undefined;
  readonly largura: number;
  readonly atras?: string;
  readonly children: ReactNode;
}

export function CartaoDeMemoria({ nome, arte, tipo, largura, atras, children }: Props) {
  const { cartela, fontes, modo } = useTema();
  const escala = largura / 284;
  const chave = arteDoEvento(arte, tipo);
  const altura = 330 * escala;
  const lado = Math.max(7, 11 * escala);
  const corte = [estilos.corte, { top: altura - lado, width: lado * 2, height: lado * 2, borderRadius: lado, backgroundColor: atras ?? cartela.fundo }];
  return (
    <View style={[estilos.cartao, { width: largura, borderRadius: Math.max(20, 30 * escala), backgroundColor: cartela.superficie }, modo === 'alto-contraste' && { borderWidth: 2, borderColor: cartela.texto }]}>
      <View style={{ height: altura, backgroundColor: ARTES[chave].fundo }}>
        <Image source={ALTAS[chave]} accessible={false} style={{ position: 'absolute', width: largura, height: altura }} />
        <Texto variante="titulo" peso="800" maxFontSizeMultiplier={LETRA_MAXIMA} style={[letraDaArte(ARTES[chave], fontes, 1.35 * escala * escalaDoNome(nome)), { marginTop: (ARTES[chave].topo ? 74 : 22) * escala, marginHorizontal: 22 * escala }]}>{nome}</Texto>
      </View>
      {children}
      <View style={[corte, { left: -lado }]} /><View style={[corte, { right: -lado }]} />
    </View>
  );
}

const estilos = StyleSheet.create({ cartao: { overflow: 'hidden' }, corte: { position: 'absolute' } });
