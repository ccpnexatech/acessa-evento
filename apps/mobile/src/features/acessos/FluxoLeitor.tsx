/**
 * Leitor por ponto (protótipo "Chegou o dia", tela 3): escolher o ponto, ler o
 * QR, ver o resultado e, se preciso, buscar pelo nome. Este arquivo só decide
 * qual tela aparece; cada tela mora no seu arquivo.
 */
import { useState } from 'react';
import type { ComponentType } from 'react';
import { useLeitor } from './ProvedorLeitor';
import { TelaBusca } from './TelaBusca';
import { TelaManual } from './TelaManual';
import { TelaPontos } from './TelaPontos';
import { TelaResultado } from './TelaResultado';
import type { Credencial, ResultadoLeitura } from './modelo';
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

type Modo = { readonly tela: 'pontos' | 'camera' | 'busca' }
  | { readonly tela: 'manual'; readonly credencial: Credencial }
  | { readonly tela: 'resultado'; readonly resultado: ResultadoLeitura; readonly voltarPara: 'camera' | 'busca' };

const VIBRACAO: Readonly<Record<ResultadoLeitura['tipo'], SinalDeLeitura>> = { liberado: 'valido', repetido: 'repetido', negado: 'invalido', invalido: 'invalido' };

export function FluxoLeitor({ Leitor, vibrar, onSair, agora = Date.now }: Props) {
  const leitor = useLeitor();
  const [modo, setModo] = useState<Modo>({ tela: 'pontos' });
  const ir = (tela: 'pontos' | 'camera' | 'busca') => () => setModo({ tela });
  const mostrar = (resultado: ResultadoLeitura, voltarPara: 'camera' | 'busca') => {
    vibrar(VIBRACAO[resultado.tipo]);
    setModo({ tela: 'resultado', resultado, voltarPara });
  };

  if (!leitor.pacote) return <TelaSemLista titulo="Leitor" carregando={leitor.carregando} erro={leitor.erro} onBaixar={() => void leitor.atualizar()} onSair={onSair} />;
  if (modo.tela === 'camera') {
    const status = <StatusDaFila naFila={leitor.naFila} conexao={leitor.conexao} />;
    return <TelaCamera Leitor={Leitor} onde={leitor.ponto?.nome} status={status} onLer={async (texto) => mostrar(await leitor.ler(texto), 'camera')} onVoltar={ir('pontos')} />;
  }
  if (modo.tela === 'resultado') return <TelaResultado resultado={modo.resultado} agora={agora()} onProximo={ir(modo.voltarPara)} onInicio={ir('pontos')} />;
  if (modo.tela === 'busca') return <TelaBusca onEscolher={(credencial) => setModo({ tela: 'manual', credencial })} onVoltar={ir('pontos')} />;
  if (modo.tela === 'manual') return <TelaManual credencial={modo.credencial} onConfirmar={async () => mostrar(await leitor.liberarManual(modo.credencial), 'busca')} onVoltar={ir('busca')} />;
  return <TelaPontos onLer={ir('camera')} onBuscar={ir('busca')} onSair={onSair} />;
}
