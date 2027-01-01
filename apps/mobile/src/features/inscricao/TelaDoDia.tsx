/**
 * Hoje (ADR 0058): um cartão grande do evento da vez, em três momentos. O que
 * acontece agora vem da agenda por `agora`, porque as features não se importam.
 */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AbasDeTexto, IngressoAberto, Surge, Tela } from '@acessa-evento/ui';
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
  const { nome, arte, tipo } = ingresso.evento;
  const desenho = { arte, tipo, altura: ALTURA };
  return (
    <Tela titulo="Hoje" acao={acao}>
      <View className="-mt-1"><AbasDeTexto rotulo="Momento" opcoes={MOMENTOS} escolhida={momento} aoEscolher={(valor) => setEscolhido(valor as Momento)} /></View>
      <Surge key={momento} jeito="aparece">
        {momento === 'entrar'
          ? <IngressoAberto {...desenho} verso alturaDaArte={50} testID="cartao-do-dia"><CodigoDeEntrada ingresso={ingresso} /></IngressoAberto>
          : <IngressoAberto {...desenho} nome={nome} alturaDaArte={ALTURA_DA_ARTE} testID="cartao-do-dia"><View className="p-[22px]" style={{ minHeight: ALTURA - ALTURA_DA_ARTE }}>{momento === 'agora' ? agora : <CaminhoDoEvento evento={ingresso.evento} hoje={hoje} />}</View></IngressoAberto>}
      </Surge>
    </Tela>
  );
}
