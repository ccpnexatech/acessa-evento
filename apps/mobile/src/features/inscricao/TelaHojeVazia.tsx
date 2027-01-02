/** Hoje, para quem ainda não tem evento pela frente: diz isso e leva até a lista. */
import type { ReactNode } from 'react';
import { Botao, Carregando, EstadoTela, Tela } from '@acessa-evento/ui';

export function TelaHojeVazia({ onVerEventos, acao, carregando = false }: { readonly onVerEventos: () => void; readonly acao?: ReactNode; readonly carregando?: boolean }) {
  if (carregando) return <Tela titulo="Hoje" acao={acao}><Carregando rotulo="Procurando seus ingressos" /></Tela>;
  return (
    <Tela titulo="Hoje" acao={acao}>
      <EstadoTela tipo="vazio" titulo="Nenhum evento pela frente" texto="Quando você tiver um ingresso, a programação e o caminho até a entrada aparecem aqui." />
      <Botao rotulo="Ver eventos" onPress={onVerEventos} />
    </Tela>
  );
}
