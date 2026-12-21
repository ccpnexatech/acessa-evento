/**
 * Credenciamento da equipe (protótipo C1 a C3): início com portão e fila,
 * leitor de QR, resultado e busca manual. Este arquivo só decide qual tela
 * aparece; a câmera e a vibração chegam por props, para testar sem aparelho.
 */
import { useState } from 'react';
import type { ComponentType } from 'react';
import { useCredenciamento } from './ProvedorCredenciamento';
import { TelaBusca } from './TelaBusca';
import { TelaInicio } from './TelaInicio';
import { TelaManual } from './TelaManual';
import { TelaResultado } from './TelaResultado';
import type { Participante, Resultado } from './modelo';
import { StatusDaFila } from '../../shared/portao/StatusDaFila';
import { TelaCamera } from '../../shared/portao/TelaCamera';
import { TelaSemLista } from '../../shared/portao/TelaSemLista';
import type { PropsLeitor } from '../../shared/portao/LeitorCamera';
import type { SinalDeLeitura } from '../../shared/portao/vibracao';

interface Props {
  readonly Leitor: ComponentType<PropsLeitor>;
  readonly vibrar: (sinal: SinalDeLeitura) => void;
  readonly onSair: () => void;
  readonly agora?: () => number;
}

type Modo = { readonly tela: 'inicio' | 'camera' | 'busca' }
  | { readonly tela: 'manual'; readonly participante: Participante }
  | { readonly tela: 'resultado'; readonly resultado: Resultado; readonly voltarPara: 'camera' | 'busca' };

export function FluxoCredenciamento({ Leitor, vibrar, onSair, agora = Date.now }: Props) {
  const credenciamento = useCredenciamento();
  const [modo, setModo] = useState<Modo>({ tela: 'inicio' });
  const ir = (tela: 'inicio' | 'camera' | 'busca') => () => setModo({ tela });
  const mostrar = (resultado: Resultado, voltarPara: 'camera' | 'busca') => {
    vibrar(resultado.tipo);
    setModo({ tela: 'resultado', resultado, voltarPara });
  };

  if (!credenciamento.pacote) return <TelaSemLista titulo="Credenciamento" carregando={credenciamento.carregando} erro={credenciamento.erro} onBaixar={() => void credenciamento.baixarPacote()} onSair={onSair} />;
  if (modo.tela === 'camera') {
    const status = <StatusDaFila naFila={credenciamento.naFila} conexao={credenciamento.conexao} />;
    return <TelaCamera Leitor={Leitor} status={status} onLer={async (texto) => mostrar(await credenciamento.ler(texto), 'camera')} onVoltar={ir('inicio')} />;
  }
  if (modo.tela === 'resultado') return <TelaResultado resultado={modo.resultado} agora={agora()} onProximo={ir(modo.voltarPara)} onInicio={ir('inicio')} />;
  if (modo.tela === 'busca') return <TelaBusca onEscolher={(participante) => setModo({ tela: 'manual', participante })} onVoltar={ir('inicio')} agora={agora()} />;
  if (modo.tela === 'manual') {
    return <TelaManual participante={modo.participante} onConfirmar={async () => mostrar(await credenciamento.checkinManual(modo.participante.ingressoId), 'busca')} onVoltar={ir('busca')} />;
  }
  return <TelaInicio onLer={ir('camera')} onBuscar={ir('busca')} onSair={onSair} />;
}
