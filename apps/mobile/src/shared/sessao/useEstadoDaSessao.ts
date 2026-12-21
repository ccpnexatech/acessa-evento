/**
 * Quem está usando o app: restaura a sessão guardada ao abrir, guarda a conta
 * ao entrar e limpa o aparelho ao sair ou excluir a conta.
 */
import { useCallback, useEffect, useState } from 'react';
import type { Cofre } from '../armazenamento/cofre';
import type { ApiAcesso, Conta } from './api';
import type { ArmazenamentoSessao } from './armazenamento';
import { CHAVE_CONTA, limparAparelho, restaurarSessao } from './restauracao';
import type { EstadoSessao } from './restauracao';

export function useEstadoDaSessao(api: ApiAcesso, sessao: ArmazenamentoSessao, cofre: Cofre) {
  const [estado, setEstado] = useState<EstadoSessao>({ tipo: 'carregando' });

  useEffect(() => {
    let vivo = true;
    void restaurarSessao(api, sessao, cofre).then((restaurado) => {
      if (vivo) setEstado(restaurado);
    });
    return () => {
      vivo = false;
    };
  }, [api, sessao, cofre]);

  const entrou = useCallback((conta: Conta) => {
    setEstado({ tipo: 'logado', conta });
    void cofre.gravar(CHAVE_CONTA, JSON.stringify(conta));
  }, [cofre]);
  const sairDoAparelho = useCallback(async () => {
    await limparAparelho(sessao, cofre);
    setEstado({ tipo: 'anonimo' });
  }, [sessao, cofre]);
  const sair = useCallback(async () => {
    await api.sair().catch(() => undefined);
    await sairDoAparelho();
  }, [api, sairDoAparelho]);
  const excluirConta = useCallback(async () => {
    await api.excluirConta();
    await sairDoAparelho();
  }, [api, sairDoAparelho]);

  return { estado, entrou, sair, excluirConta };
}
