/**
 * Estado do aparelho da equipe: pacote do evento (lista + chaves públicas),
 * portão, fila de check-ins e sincronização. Tudo funciona sem internet
 * depois que o pacote foi baixado uma vez.
 */
import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { ConexaoDoPortao } from '../../shared/portao/fila';
import type { Pacote, Resultado } from './modelo';
import { useEstadoDoCredenciamento } from './useEstadoDoCredenciamento';
import type { EntradaDoCredenciamento } from './useEstadoDoCredenciamento';

export interface ValorCredenciamento {
  readonly pacote: Pacote | null;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly conexao: ConexaoDoPortao;
  readonly naFila: number;
  /** Primeira entrada conhecida, do servidor ou deste aparelho (relatório F7). */
  readonly primeiraEntrada: (ingressoId: string) => { readonly em: string; readonly portao: string } | null;
  readonly portao: string;
  readonly definirPortao: (texto: string) => void;
  readonly baixarPacote: () => Promise<void>;
  readonly sincronizar: () => Promise<void>;
  /** Lê um QR: decide offline e, se válido, põe o check-in na fila. */
  readonly ler: (texto: string) => Promise<Resultado>;
  /** Check-in manual depois de conferir documento com foto. */
  readonly checkinManual: (ingressoId: string) => Promise<Resultado>;
}

const Contexto = createContext<ValorCredenciamento | null>(null);

export function ProvedorCredenciamento({ children, ...entrada }: EntradaDoCredenciamento & { readonly children: ReactNode }) {
  return <Contexto.Provider value={useEstadoDoCredenciamento(entrada)}>{children}</Contexto.Provider>;
}

export function useCredenciamento(): ValorCredenciamento {
  const credenciamento = useContext(Contexto);
  if (!credenciamento) throw new Error('useCredenciamento precisa estar dentro de <ProvedorCredenciamento>.');
  return credenciamento;
}
