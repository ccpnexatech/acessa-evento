/**
 * Estado do leitor por ponto: pacote do evento, ponto escolhido, fila de
 * leituras e sincronização. Depois do primeiro pacote, tudo funciona sem internet.
 */
import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { ConexaoDoPortao } from '../../shared/portao/fila';
import type { Credencial, PacoteAcessos, Ponto, ResultadoLeitura } from './modelo';
import { useEstadoDoLeitor } from './useEstadoDoLeitor';
import type { EntradaDoLeitor } from './useEstadoDoLeitor';

export interface ValorLeitor {
  readonly pacote: PacoteAcessos | null;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly conexao: ConexaoDoPortao;
  readonly naFila: number;
  /** Quantas pessoas já entraram, pelo que este aparelho sabe. */
  readonly entraram: number;
  readonly ponto: Ponto | null;
  readonly escolherPonto: (id: string) => void;
  readonly atualizar: () => Promise<void>;
  /** Lê um QR, decide sem internet e põe a leitura (liberada ou barrada) na fila. */
  readonly ler: (texto: string) => Promise<ResultadoLeitura>;
  /** Liberação à mão, depois de conferir documento com foto. */
  readonly liberarManual: (credencial: Credencial) => Promise<ResultadoLeitura>;
  /** Marca a meia-entrada como conferida ou não apresentada (precisa de internet). */
  readonly conferirMeia: (meiaId: string, resultado: 'confirmada' | 'recusada') => Promise<string | null>;
}

const Contexto = createContext<ValorLeitor | null>(null);

export function ProvedorLeitor({ children, ...entrada }: EntradaDoLeitor & { readonly children: ReactNode }) {
  return <Contexto.Provider value={useEstadoDoLeitor(entrada)}>{children}</Contexto.Provider>;
}

export function useLeitor(): ValorLeitor {
  const leitor = useContext(Contexto);
  if (!leitor) throw new Error('useLeitor precisa estar dentro de <ProvedorLeitor>.');
  return leitor;
}
