/** Organizações em que a pessoa pode criar evento; a primeira já vem escolhida no rascunho. */
import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { ApiMontar } from './api';
import { podeCriarEm } from './modelo';
import type { OrganizacaoMinha, RascunhoEvento } from './modelo';

export function useMinhasOrganizacoes(api: ApiMontar, setRascunho: Dispatch<SetStateAction<RascunhoEvento>>) {
  const [organizacoes, setOrganizacoes] = useState<OrganizacaoMinha[]>([]);
  useEffect(() => {
    let vivo = true;
    void api.organizacoes().then((lista) => {
      if (!vivo) return;
      const minhas = lista.filter(podeCriarEm);
      setOrganizacoes(minhas);
      const primeira = minhas[0];
      if (primeira) setRascunho((atual) => ({ ...atual, organizacaoId: primeira.id }));
    }).catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [api, setRascunho]);
  const incluir = (organizacao: OrganizacaoMinha) => setOrganizacoes((lista) => [...lista, organizacao]);
  return { organizacoes, incluir };
}
