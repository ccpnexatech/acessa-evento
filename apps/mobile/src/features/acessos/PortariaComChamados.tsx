/** A portaria tem duas telas, trocadas na pílula de baixo: a câmera e os chamados. Trocar não perde as leituras que esperam envio. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { NavegacaoDaEquipe } from '@acessa-evento/ui';
import type { TelaDaEquipe } from '@acessa-evento/ui';
import type { ApiChamados } from '../../shared/chamados/api';
import { FluxoChamados } from './FluxoChamados';
import { useChamadosDoEvento } from './useChamadosDoEvento';

interface Props {
  readonly api: ApiChamados;
  readonly slug: string;
  readonly aoChegar: () => void;
  readonly onSair: () => void;
  readonly agora?: () => number;
  /** O leitor, que recebe a pílula para pôr embaixo da busca. */
  readonly leitor: (navegacao: ReactNode) => ReactNode;
}

export function PortariaComChamados({ api, slug, aoChegar, onSair, leitor, agora = Date.now }: Props) {
  const fila = useChamadosDoEvento(api, slug, aoChegar);
  const [tela, setTela] = useState<TelaDaEquipe>('portaria');
  const [ocupada, setOcupada] = useState(false);
  const navegacao = <NavegacaoDaEquipe tela={tela} esperando={fila.esperando} aoTrocar={setTela} />;
  if (tela === 'portaria') return leitor(navegacao);
  const indo = fila.chamados.some((chamado) => chamado.souEu);
  return (
    <View className="flex-1">
      <FluxoChamados api={api} fila={fila} agora={agora()} onSair={onSair} aoOcupar={setOcupada} />
      {ocupada || indo ? null : <View pointerEvents="box-none" className="absolute inset-x-0 bottom-7 items-center">{navegacao}</View>}
    </View>
  );
}
