/** Guarda o dia ou o lugar. Se já há gente com ingresso, mostra antes o que mudou e avisa todo mundo. */
import { useState } from 'react';
import type { Troca } from '@acessa-evento/ui';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { Valores } from './modelo';
import { avisoDaMudanca, trocasEntre } from './mudancas';
import { useMontagem } from './ProvedorDaMontagem';

export function useGuardarMudanca(aoFechar: () => void) {
  const { evento, hoje, api, alterar, recarregar } = useMontagem();
  const [pendente, setPendente] = useState<{ readonly valores: Valores; readonly trocas: readonly Troca[] } | null>(null);
  const envio = useEnvio();
  const guardar = (valores: Valores) => {
    const trocas = evento.publicado && evento.confirmados ? trocasEntre(evento, valores, hoje) : [];
    if (trocas.length) return setPendente({ valores, trocas });
    void envio.enviar(async () => { await alterar(valores); aoFechar(); });
  };
  const mudarEAvisar = () => void envio.enviar(async () => {
    if (!pendente) return;
    const { inicio, fim, ...resto } = pendente.valores;
    const mudouODia = typeof inicio === 'string' && typeof fim === 'string' && (inicio !== evento.inicio || fim !== evento.fim);
    if (mudouODia) await api.adiar(evento.slug, { inicio, fim, motivo: 'Quem organiza mudou o dia.' });
    if (Object.keys(resto).length) await alterar(resto);
    await api.avisar(evento.slug, avisoDaMudanca(pendente.trocas));
    await recarregar();
    aoFechar();
  });
  return { ...envio, pendente, guardar, mudarEAvisar };
}
