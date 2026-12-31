/** A API da participação já ligada à sessão da pessoa. */
import { useMemo } from 'react';
import { useSessao } from '../sessao/ProvedorSessao';
import { apiParticipacao } from './api';
import type { ApiParticipacao } from './api';

export function useParticipacao(): ApiParticipacao {
  const { requisitar } = useSessao();
  return useMemo(() => apiParticipacao(requisitar), [requisitar]);
}
