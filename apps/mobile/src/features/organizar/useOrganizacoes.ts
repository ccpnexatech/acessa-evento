/** As organizações em que a pessoa pode criar evento. A primeira já vem escolhida; sem nenhuma, vale o nome dela. */
import { useEffect, useState } from 'react';
import type { ApiMontar } from './api';
import { podeCriarEm } from './modelo';
import type { OrganizacaoMinha, RascunhoEvento } from './modelo';

export function useOrganizacoes(api: ApiMontar, mudar: (parte: Partial<RascunhoEvento>) => void) {
  const [organizacoes, setOrganizacoes] = useState<readonly OrganizacaoMinha[]>([]);
  useEffect(() => {
    let vivo = true;
    void api.organizacoes().then((lista) => {
      if (!vivo) return;
      const minhas = lista.filter(podeCriarEm);
      setOrganizacoes(minhas);
      if (minhas[0]) mudar({ organizacaoId: minhas[0].id });
    }).catch(() => undefined);
    return () => { vivo = false; };
  }, [api, mudar]);
  const incluir = (organizacao: OrganizacaoMinha) => setOrganizacoes((lista) => [...lista, organizacao]);
  return { organizacoes, incluir };
}
