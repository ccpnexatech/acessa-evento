/** O ingresso da chegada: vem girando do fundo, para inclinado e, quando a pessoa pede, vira para o código. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../tema/contexto.ts';
import { Texto } from '../base/Texto.tsx';
import { Anima } from '../movimento/Anima.tsx';
import { DoisLados } from '../movimento/DoisLados.tsx';
import { Transita } from '../movimento/Transita.tsx';
import { CanhotoDaPessoa } from './CanhotoDaPessoa.tsx';
import { CartaoDeMemoria } from './CartaoDeMemoria.tsx';

export interface PropsDoCartao {
  readonly evento: { readonly nome: string; readonly arte?: string | null | undefined; readonly tipo?: string | null | undefined };
  /** Nome de quem vai e quando, escritos no canhoto branco. */
  readonly pessoa: string;
  readonly quando: string;
  /** O código do ingresso, no lado de trás. */
  readonly codigo?: ReactNode;
  readonly virado?: boolean;
  readonly atras: string;
}

const LARGURA = 284;

export function CartaoQueChega({ evento, pessoa, quando, codigo, virado = false, atras }: PropsDoCartao) {
  const { cartela } = useTema();
  const frente = <CartaoDeMemoria {...evento} largura={LARGURA} atras={atras}><CanhotoDaPessoa pessoa={pessoa} quando={quando} /></CartaoDeMemoria>;
  const verso = (
    <View style={[estilos.verso, { backgroundColor: cartela.superficie }]}>
      {codigo}
      <Texto variante="titulo" centro style={estilos.nome}>{pessoa}</Texto>
      <Texto variante="legenda" tom="suave" centro>{quando}</Texto>
    </View>
  );
  return (
    <Anima jeito="ingressoVemGirando" style={estilos.cartao}>
      <Transita muda={['transform']} duracao={820} curva="giraNaChegada" style={{ transform: [{ rotate: virado ? '0deg' : '-6deg' }] }}>
        {codigo ? <DoisLados virado={virado} duracao={820} curva="giraNaChegada" frente={frente} verso={verso} /> : frente}
      </Transita>
    </Anima>
  );
}

const estilos = StyleSheet.create({
  cartao: { width: LARGURA },
  verso: { width: LARGURA, minHeight: 418, borderRadius: 30, alignItems: 'center', justifyContent: 'center', gap: 5, padding: 22 },
  nome: { marginTop: 17 },
});
