/** Contexto da agenda, compartilhado entre a lista e o detalhe; o estado mora em useEstadoDaAgenda. */
import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Requisitor } from '../../shared/api/cliente';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { Agenda, Conexao } from './modelo';
import { useEstadoDaAgenda } from './useEstadoDaAgenda';

export type { Conexao } from './modelo';

export interface ValorAgenda {
  readonly agenda: Agenda | null;
  readonly carregando: boolean;
  readonly conexao: Conexao;
  readonly erro: string | null;
  readonly favoritas: ReadonlySet<string>;
  readonly pendentes: number;
  readonly alternarFavorita: (atividadeId: string) => Promise<void>;
  readonly atualizar: () => Promise<void>;
}

const Contexto = createContext<ValorAgenda | null>(null);

interface Props {
  readonly slug: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly children: ReactNode;
}

export function ProvedorAgenda({ slug, requisitar, cofre, children }: Props) {
  const estado = useEstadoDaAgenda(slug, requisitar, cofre);
  const { agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita, atualizar } = estado;
  const valor = useMemo<ValorAgenda>(
    () => ({ agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita, atualizar }),
    [agenda, carregando, conexao, erro, favoritas, pendentes, alternarFavorita, atualizar],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAgenda(): ValorAgenda {
  const agenda = useContext(Contexto);
  if (!agenda) throw new Error('useAgenda precisa estar dentro de <ProvedorAgenda>.');
  return agenda;
}
