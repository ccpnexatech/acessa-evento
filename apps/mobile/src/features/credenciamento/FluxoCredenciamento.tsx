/**
 * Credenciamento da equipe (ADR 0058): abre na câmera; o nome do portão leva
 * à lista e à fila deste aparelho, e a busca sobe por cima. Este arquivo só decide qual tela
 * aparece; a câmera e a vibração chegam por props, para testar sem aparelho.
 */
import { useState } from 'react';
import type { ComponentType } from 'react';
import { useCredenciamento } from './ProvedorCredenciamento';
import { BuscaDoCredenciamento } from './BuscaDoCredenciamento';
import { entradasDoEvento } from './entradas';
import { TelaInicio } from './TelaInicio';
import { TelaManual } from './TelaManual';
import { TelaResultado } from './TelaResultado';
import type { Participante, Resultado } from './modelo';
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

type Modo = { readonly tela: 'inicio' | 'camera' }
  | { readonly tela: 'manual'; readonly participante: Participante }
  | { readonly tela: 'resultado'; readonly resultado: Resultado };

export function FluxoCredenciamento({ Leitor, vibrar, onSair, agora = Date.now }: Props) {
  const credenciamento = useCredenciamento();
  const [modo, setModo] = useState<Modo>({ tela: 'camera' });
  const ir = (tela: 'inicio' | 'camera') => () => setModo({ tela });
  const mostrar = (resultado: Resultado) => {
    vibrar(resultado.tipo);
    setModo({ tela: 'resultado', resultado });
  };

  if (!credenciamento.pacote) return <TelaSemLista titulo="Credenciamento" carregando={credenciamento.carregando} erro={credenciamento.erro} onBaixar={() => void credenciamento.baixarPacote()} onSair={onSair} />;
  if (modo.tela === 'resultado') return <TelaResultado resultado={modo.resultado} agora={agora()} onProximo={ir('camera')} />;
  if (modo.tela === 'manual') {
    return <TelaManual participante={modo.participante} onConfirmar={async () => mostrar(await credenciamento.checkinManual(modo.participante.ingressoId))} onVoltar={ir('camera')} />;
  }
  if (modo.tela === 'inicio') return <TelaInicio onLer={ir('camera')} onSair={onSair} />;
  return (
    <TelaCamera Leitor={Leitor} onde={credenciamento.portao || 'Dê um nome ao portão'} entraram={entradasDoEvento(credenciamento.pacote.participantes, credenciamento.primeiraEntrada).total} fila={credenciamento}
      onLer={async (texto) => mostrar(await credenciamento.ler(texto))} onOnde={ir('inicio')} onVoltar={onSair}
      busca={<BuscaDoCredenciamento agora={agora()} onEscolher={(participante) => setModo({ tela: 'manual', participante })} />} />
  );
}
