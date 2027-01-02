/** Ao abrir um evento: a conferência, se ele ainda está nela, ou o painel. */
import { useState } from 'react';
import { useMontagem } from './ProvedorDaMontagem';
import { TelaConferencia } from './TelaConferencia';
import { TelaPainel } from './TelaPainel';

interface Props { readonly novo: boolean; readonly onIr: (tela: string) => void; readonly onSair: () => void }

export function EntradaDoEvento(props: Props) {
  const { evento } = useMontagem();
  const [montando, setMontando] = useState(false);
  if (evento.emConferencia && !evento.publicado && !montando) return <TelaConferencia onContinuar={() => setMontando(true)} onVoltar={props.onSair} />;
  return <TelaPainel {...props} />;
}
