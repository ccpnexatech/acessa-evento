/** A API de cuidar do evento já ligada à sessão da pessoa. */
import { useMemo } from 'react';
import { useSessao } from '../../shared/sessao/ProvedorSessao';
import { apiConducao } from './api';
import type { ApiConducao } from './api';

export function useConducao(): ApiConducao {
  const { requisitar } = useSessao();
  return useMemo(() => apiConducao(requisitar), [requisitar]);
}
