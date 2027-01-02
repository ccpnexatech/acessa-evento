/** Os chamados do evento para quem está na portaria: busca de tempo em tempo e vibra quando chega alguém novo. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AcaoDaEquipe, ApiChamados } from '../../shared/chamados/api';
import type { ChamadoDaEquipe } from '../../shared/chamados/tipos';
import { useDeTempoEmTempo } from '../../shared/hooks/useDeTempoEmTempo';
import { useEnvio } from '../../shared/hooks/useEnvio';

const A_CADA = 7000;
export type ChamadosDoEvento = ReturnType<typeof useChamadosDoEvento>;

export function useChamadosDoEvento(api: ApiChamados, slug: string, aoChegar: () => void) {
  const [chamados, setChamados] = useState<readonly ChamadoDaEquipe[]>([]);
  const conhecidos = useRef<ReadonlySet<string>>(new Set());
  const { enviando, erro, enviar } = useEnvio();
  const receber = useCallback((lista: readonly ChamadoDaEquipe[]) => {
    if (lista.some(({ id }) => !conhecidos.current.has(id))) aoChegar();
    conhecidos.current = new Set(lista.map(({ id }) => id));
    setChamados(lista);
  }, [aoChegar]);
  // Sem internet a portaria continua lendo ingressos; os chamados voltam quando a rede voltar.
  const buscar = useCallback(() => void api.doEvento(slug).then(receber).catch(() => undefined), [api, slug, receber]);
  useEffect(buscar, [buscar]);
  useDeTempoEmTempo(buscar, A_CADA);
  const atender = (id: string, acao: AcaoDaEquipe) => enviar(async () => { await api.atender(id, acao); receber(await api.doEvento(slug)); });
  return { chamados, esperando: chamados.filter((chamado) => !chamado.quemVai).length, enviando, erro, atender, buscar };
}
