/**
 * A primeira tela do app: o símbolo do Picote nasce pequeno, cresce e vira a
 * página, com o sol, o papel picotado, o nome e as ações no rodapé. Com
 * "reduzir movimento", a página já aparece pronta.
 */
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { POENTE } from '../../marca.ts';
import { useTema } from '../../tema/contexto.ts';
import { useMargensSeguras } from '../estrutura/MargensSeguras.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { PaginaDoPoente } from './PaginaDoPoente.tsx';
import { SimboloQueCresce } from './SimboloQueCresce.tsx';

/* eslint-disable-next-line @typescript-eslint/no-require-imports -- imagem estática: o empacotador só resolve com require literal. */
const NOME = require('../../../marca/nome.png') as ImageSourcePropType;
const DURACAO = 1700;
/** O que os dois botões ocupam embaixo, em qualquer tela. */
const RODAPE = 140;

export function AberturaDaMarca({ children }: { readonly children: ReactNode }) {
  const { reduzirMovimento } = useTema();
  const { width: largura, height: altura } = useWindowDimensions();
  const margens = useMargensSeguras();
  const [cresceu, setCresceu] = useState(reduzirMovimento);
  useEffect(() => {
    const relogio = setTimeout(() => setCresceu(true), DURACAO);
    return () => clearTimeout(relogio);
  }, []);
  // Medidas do quadro (390 por 844); em tela baixa ou larga, encolhe para o rodapé caber.
  // O papel precisa tocar as duas bordas, a não ser em tela tão baixa que os furinhos iriam para trás dos botões.
  const pelaAltura = (altura - RODAPE) / (844 - RODAPE);
  const escala = Math.min(largura / 390, altura < 620 ? pelaAltura : Math.max(pelaAltura, largura / 436));
  const medidas = { largura, altura, centro: 282 * escala, escala };
  return (
    <View testID="abertura-da-marca" style={{ flex: 1, backgroundColor: POENTE.vinho }}>
      <PaginaDoPoente {...medidas} />
      {cresceu || reduzirMovimento ? null : <SimboloQueCresce {...medidas} />}
      <Anima jeito="depoisDaAbertura" style={{ position: 'absolute', left: (largura - 197 * escala) / 2, top: 541 * escala }}>
        <Image source={NOME} accessible accessibilityRole="header" accessibilityLabel="Picote" resizeMode="contain" style={{ width: 197 * escala, height: 81 * escala }} />
      </Anima>
      <Anima jeito="depoisDaAbertura" style={{ flex: 1, justifyContent: 'flex-end', gap: 2, width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: Math.max(margens.bottom, 8) }}>{children}</Anima>
    </View>
  );
}
