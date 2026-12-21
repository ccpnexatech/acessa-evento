/**
 * Ingressos da pessoa, guardados no aparelho: a aba Ingresso abre sem internet.
 * Sincroniza ao abrir, ao voltar para o app e, sem internet, a cada 30 s; uma inscrição nova entra na hora.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTentarDeNovo } from '../../shared/hooks/useTentarDeNovo';
import { lerJson } from '../../shared/armazenamento/cofre';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { ApiInscricao } from './api';
import type { Ingresso } from './modelo';

export const CHAVE_INGRESSOS = 'ingressos';

export function useEstadoDosIngressos(api: ApiInscricao, cofre: Cofre) {
  const [ingressos, setIngressos] = useState<readonly Ingresso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [offline, setOffline] = useState(false);

  const guardar = useCallback((lista: readonly Ingresso[]) => {
    setIngressos(lista);
    void cofre.gravar(CHAVE_INGRESSOS, JSON.stringify(lista)).catch(() => undefined);
  }, [cofre]);

  const atualizar = useCallback(async () => {
    try {
      guardar(await api.ingressos());
      setOffline(false);
    } catch {
      setOffline(true);
    } finally {
      setCarregando(false);
    }
  }, [api, guardar]);

  useEffect(() => {
    let vivo = true;
    void (async () => {
      const salvos = await lerJson<Ingresso[]>(cofre, CHAVE_INGRESSOS);
      if (vivo && salvos) {
        setIngressos(salvos);
        setCarregando(false);
      }
      if (vivo) await atualizar();
    })();
    return () => {
      vivo = false;
    };
  }, [cofre, atualizar]);

  const adicionar = useCallback((ingresso: Ingresso) => {
    setIngressos((atual) => {
      const lista = [...atual.filter((guardado) => guardado.id !== ingresso.id), ingresso];
      void cofre.gravar(CHAVE_INGRESSOS, JSON.stringify(lista)).catch(() => undefined);
      return lista;
    });
  }, [cofre]);

  // Ao voltar para o app e, sem internet, a cada 30 segundos, como a agenda.
  useTentarDeNovo(atualizar, offline);
  return { ingressos, carregando, offline, adicionar, atualizar };
}
