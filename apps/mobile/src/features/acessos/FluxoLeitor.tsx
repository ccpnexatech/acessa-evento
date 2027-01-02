/**
 * Leitor por ponto (ADR 0058): com o ponto escolhido, abre direto na câmera;
 * a busca pelo nome sobe por cima dela. Este arquivo só decide
 * qual tela aparece; cada tela mora no seu arquivo.
 */
import { useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { useLeitor } from './ProvedorLeitor';
import { BuscaDoLeitor } from './BuscaDoLeitor';
import { TelaManual } from './TelaManual';
import { TelaPontos } from './TelaPontos';
import { TelaResultado } from './TelaResultado';
import type { Credencial, ResultadoLeitura } from './modelo';
import { TelaCamera } from '../../shared/portao/TelaCamera';
import { TelaSemLista } from '../../shared/portao/TelaSemLista';
import type { PropsLeitor } from '../../shared/portao/LeitorCamera';
import type { SinalDeLeitura } from '../../shared/portao/vibracao';

interface Props {
  readonly Leitor: ComponentType<PropsLeitor>;
  readonly vibrar: (sinal: SinalDeLeitura) => void;
  readonly onSair: () => void;
  readonly agora?: () => number;
  /** A troca entre a câmera e os chamados. */
  readonly navegacao?: ReactNode;
}

type Modo = { readonly tela: 'pontos' | 'camera' }
  | { readonly tela: 'manual'; readonly credencial: Credencial }
  | { readonly tela: 'resultado'; readonly resultado: ResultadoLeitura };

const VIBRACAO: Readonly<Record<ResultadoLeitura['tipo'], SinalDeLeitura>> = { liberado: 'valido', repetido: 'repetido', negado: 'invalido', invalido: 'invalido' };

export function FluxoLeitor({ Leitor, vibrar, onSair, agora = Date.now, navegacao }: Props) {
  const leitor = useLeitor();
  const [modo, setModo] = useState<Modo>({ tela: 'camera' });
  const ir = (tela: 'pontos' | 'camera') => () => setModo({ tela });
  const mostrar = (resultado: ResultadoLeitura) => {
    vibrar(VIBRACAO[resultado.tipo]);
    setModo({ tela: 'resultado', resultado });
  };

  if (!leitor.pacote) return <TelaSemLista titulo="Leitor" carregando={leitor.carregando} erro={leitor.erro} onBaixar={() => void leitor.atualizar()} onSair={onSair} />;
  if (modo.tela === 'resultado') return <TelaResultado resultado={modo.resultado} agora={agora()} onProximo={ir('camera')} />;
  if (modo.tela === 'manual') return <TelaManual credencial={modo.credencial} onConfirmar={async () => mostrar(await leitor.liberarManual(modo.credencial))} onVoltar={ir('camera')} />;
  // Sem ponto escolhido não há o que decidir: primeiro a lista de pontos.
  if (modo.tela === 'pontos' || !leitor.ponto) return <TelaPontos onEscolher={ir('pontos')} onLer={ir('camera')} onSair={onSair} />;
  return (
    <TelaCamera Leitor={Leitor} onde={leitor.ponto.nome} entraram={leitor.entraram} fila={leitor} onLer={async (texto) => mostrar(await leitor.ler(texto))}
      onOnde={ir('pontos')} onVoltar={onSair} navegacao={navegacao} busca={<BuscaDoLeitor onEscolher={(credencial) => setModo({ tela: 'manual', credencial })} />} />
  );
}
