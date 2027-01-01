/** Contexto dos ingressos da pessoa; o estado mora em useEstadoDosIngressos. */
import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { ApiInscricao } from './api';
import type { Ingresso } from './modelo';
import { hojeEmFortaleza } from '../../shared/evento/bilhete';
import { emOrdemDeUso } from './eventoDaVez';
import { useEstadoDosIngressos } from './useEstadoDosIngressos';

export interface ValorIngressos {
  readonly ingressos: readonly Ingresso[];
  readonly carregando: boolean;
  readonly offline: boolean;
  readonly adicionar: (ingresso: Ingresso) => void;
  readonly atualizar: () => Promise<void>;
}

const Contexto = createContext<ValorIngressos | null>(null);

export function ProvedorIngressos({ api, cofre, children }: { api: ApiInscricao; cofre: Cofre; children: ReactNode }) {
  const { ingressos: guardados, carregando, offline, adicionar, atualizar } = useEstadoDosIngressos(api, cofre);
  const ingressos = useMemo(() => emOrdemDeUso(guardados, hojeEmFortaleza()), [guardados]);
  const valor = useMemo(() => ({ ingressos, carregando, offline, adicionar, atualizar }), [ingressos, carregando, offline, adicionar, atualizar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIngressos(): ValorIngressos {
  const ingressos = useContext(Contexto);
  if (!ingressos) throw new Error('useIngressos precisa estar dentro de <ProvedorIngressos>.');
  return ingressos;
}

/** Para telas abertas também sem login: null quando ninguém entrou. */
export function useIngressosOpcional(): ValorIngressos | null {
  return useContext(Contexto);
}
