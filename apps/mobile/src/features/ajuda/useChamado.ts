/** O chamado da pessoa neste evento: busca de tempo em tempo enquanto a Ajuda está aberta e guarda o que ela fez. */
import { useCallback, useEffect, useState } from 'react';
import type { ApiChamados } from '../../shared/chamados/api';
import { SEM_CHAMADO } from '../../shared/chamados/tipos';
import type { SituacaoDoChamado } from '../../shared/chamados/tipos';
import { useDeTempoEmTempo } from '../../shared/hooks/useDeTempoEmTempo';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { Ajuda } from '../../shared/vitrine/vocabulario';

const A_CADA = 5000;
export type Chamado = ReturnType<typeof useChamado>;

export function useChamado(api: ApiChamados, slug: string | null) {
  const [situacao, setSituacao] = useState<SituacaoDoChamado>(SEM_CHAMADO);
  const { enviando, erro, enviar } = useEnvio();
  const buscar = useCallback(() => { if (slug) void api.meu(slug).then(setSituacao).catch(() => undefined); }, [api, slug]);
  useEffect(buscar, [buscar]);
  useDeTempoEmTempo(buscar, A_CADA, Boolean(slug));
  const fazer = async (trabalho: (endereco: string) => Promise<SituacaoDoChamado>): Promise<boolean> => {
    let foi = false;
    await enviar(async () => { if (slug) { setSituacao(await trabalho(slug)); foi = true; } });
    return foi;
  };
  return {
    ...situacao, enviando, erro,
    chamar: (lugar: string, ajudas: readonly Ajuda[]) => fazer((endereco) => api.chamar(endereco, lugar, ajudas)),
    escrever: (texto: string) => fazer((endereco) => api.escrever(endereco, texto)),
    encerrar: () => fazer(async (endereco) => { await api.encerrar(endereco); return { ...situacao, chamado: null, mensagens: [] }; }),
  };
}
