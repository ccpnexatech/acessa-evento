/**
 * Hoje (ADR 0058): um cartão grande do evento da vez, em três momentos. O que
 * acontece agora vem da agenda por `agora`, porque as features não se importam.
 */
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AbasDeTexto, Anima, DoisLados, IngressoAberto, Tela } from '@acessa-evento/ui';
import type { Ingresso } from './modelo';
import { CaminhoDoEvento } from './CaminhoDoEvento';
import { CodigoDeEntrada } from './CodigoDeEntrada';
import { MOMENTOS, momentoInicial } from './momento';
import type { Momento } from './momento';
import { hojeEm } from './vitrine';

const ALTURA = 520;
const ALTURA_DA_ARTE = 228;

interface Props {
  readonly ingresso: Ingresso;
  readonly agora: ReactNode;
  /** Botões ao lado do título: sem internet e ajuda. */
  readonly acao: ReactNode;
  readonly hoje?: string;
  readonly relogio?: () => Date;
}

export function TelaDoDia({ ingresso, agora, acao, hoje = hojeEm(), relogio = () => new Date() }: Props) {
  const [escolhido, setEscolhido] = useState<Momento | null>(null);
  const momento = escolhido ?? momentoInicial(ingresso, hoje, relogio());
  // Ao virar para o código, a frente continua com o que tinha.
  const ultimaFrente = useRef<Momento>('chegar');
  if (momento !== 'entrar') ultimaFrente.current = momento;
  const frente = ultimaFrente.current;
  const { nome, arte, tipo } = ingresso.evento;
  const desenho = { arte, tipo, altura: ALTURA };
  return (
    <Tela titulo="Hoje" acao={acao}>
      <View className="-mt-1"><AbasDeTexto rotulo="Momento" opcoes={MOMENTOS} escolhida={momento} aoEscolher={(valor) => setEscolhido(valor as Momento)} /></View>
      <View testID="cartao-do-dia">
        <DoisLados virado={momento === 'entrar'} duracao={820} curva="vira"
          frente={<IngressoAberto {...desenho} nome={nome} alturaDaArte={ALTURA_DA_ARTE}><Anima key={frente} jeito="troca" className="p-[22px]" style={{ minHeight: ALTURA - ALTURA_DA_ARTE }}>{frente === 'agora' ? agora : <CaminhoDoEvento evento={ingresso.evento} hoje={hoje} />}</Anima></IngressoAberto>}
          verso={<IngressoAberto {...desenho} verso alturaDaArte={50}><CodigoDeEntrada ingresso={ingresso} /></IngressoAberto>} />
      </View>
    </Tela>
  );
}
