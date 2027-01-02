/** Um cartão de dois lados que vira. Só o lado que está para cima recebe toque e é lido; o de trás não atrapalha o leitor de tela. */
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Transita } from './Transita.tsx';
import type { Curva } from './curvas.ts';

interface Props {
  readonly virado: boolean;
  readonly duracao: number;
  readonly curva: Curva;
  readonly frente: ReactNode;
  readonly verso: ReactNode;
}

export function DoisLados({ virado, duracao, curva, frente, verso }: Props) {
  const lado = (aparece: boolean, graus: number, conteudo: ReactNode) => (
    <Transita muda={['transform']} duracao={duracao} curva={curva} pointerEvents={aparece ? 'auto' : 'none'} accessibilityElementsHidden={!aparece} importantForAccessibility={aparece ? 'auto' : 'no-hide-descendants'} aria-hidden={!aparece}
      style={[estilos.lado, !aparece && estilos.atras, { transform: [{ perspective: 1500 }, { rotateY: `${graus}deg` }] }]}>
      {conteudo}
    </Transita>
  );
  return <>{lado(!virado, virado ? 180 : 0, frente)}{lado(virado, virado ? 360 : 180, verso)}</>;
}

const estilos = StyleSheet.create({
  lado: { backfaceVisibility: 'hidden' },
  atras: { position: 'absolute', left: 0, right: 0, top: 0 },
});
