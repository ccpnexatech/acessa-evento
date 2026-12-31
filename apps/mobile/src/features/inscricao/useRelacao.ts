/** O que já existe entre a pessoa e o evento: salvo e lista de espera. Sem login, fica tudo vazio e tocar leva a entrar. */
import { useState } from 'react';
import { useCarga } from '../../shared/hooks/useCarga';
import { useEnvio } from '../../shared/hooks/useEnvio';
import type { ApiParticipacao, Relacao } from '../../shared/participacao/api';

export interface RelacaoComOEvento {
  readonly relacao: Relacao | null;
  readonly salvo: boolean;
  readonly erro: string | null;
  readonly enviando: boolean;
  readonly salvar: () => void;
  readonly esperar: (entrar: boolean) => void;
}

export function useRelacao(slug: string, api: ApiParticipacao | null, onPedirEntrada: () => void): RelacaoComOEvento {
  const carga = useCarga(async () => (api ? api.relacao(slug) : null), [api, slug]);
  const [salvoAgora, setSalvoAgora] = useState<boolean | null>(null);
  const envio = useEnvio();
  const salvo = salvoAgora ?? carga.dados?.salvo ?? false;
  const salvar = () => {
    if (!api) return onPedirEntrada();
    // Muda na hora; se o servidor recusar, volta ao que era.
    setSalvoAgora(!salvo);
    void envio.enviar(() => api.salvar(slug, !salvo), () => setSalvoAgora(salvo));
  };
  const esperar = (entrar: boolean) => {
    if (!api) return onPedirEntrada();
    void envio.enviar(async () => { await api.esperar(slug, entrar); carga.recarregar(); });
  };
  return { relacao: carga.dados, salvo, erro: envio.erro, enviando: envio.enviando, salvar, esperar };
}
