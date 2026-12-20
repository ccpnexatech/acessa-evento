/**
 * Quem está usando o app e com quais serviços (API, armazenamento).
 * As rotas leem daqui; testes injetam versões falsas pelas props.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { criarClienteApi, criarRequisitor } from '../api/cliente';
import type { Requisitor } from '../api/cliente';
import { cofreArquivos } from '../armazenamento/cofre';
import type { Cofre } from '../armazenamento/cofre';
import { API_URL } from '../config';
import { useDestinoGuardado } from '../hooks/useDestinoGuardado';
import { apiAcesso } from './api';
import type { ApiAcesso, Conta } from './api';
import { sessaoSegura } from './armazenamento';
import type { ArmazenamentoSessao } from './armazenamento';
import { CHAVE_CONTA, limparAparelho, restaurarSessao } from './restauracao';
import type { EstadoSessao } from './restauracao';

export type { EstadoSessao } from './restauracao';

export interface ValorSessao {
  readonly estado: EstadoSessao;
  readonly api: ApiAcesso;
  readonly requisitar: Requisitor;
  readonly sessao: ArmazenamentoSessao;
  readonly cofre: Cofre;
  readonly entrou: (conta: Conta) => void;
  readonly sair: () => Promise<void>;
  /** Exclui a conta no servidor e apaga tudo deste aparelho. Falha sem apagar nada local se o servidor recusar. */
  readonly excluirConta: () => Promise<void>;
  /** Para onde voltar depois de entrar (ex.: a inscrição que pediu login). */
  readonly lembrarDestino: (rota: string | null) => void;
  readonly consumirDestino: () => string | null;
}

const Contexto = createContext<ValorSessao | null>(null);

interface Props {
  readonly children: ReactNode;
  readonly api?: ApiAcesso;
  readonly requisitar?: Requisitor;
  readonly sessao?: ArmazenamentoSessao;
  readonly cofre?: Cofre;
}

export function ProvedorSessao({ children, api: apiInjetada, requisitar: requisitorInjetado, sessao = sessaoSegura, cofre = cofreArquivos }: Props) {
  const requisitar = useMemo(() => requisitorInjetado ?? criarRequisitor({ baseUrl: API_URL, obterToken: () => sessao.ler() }), [requisitorInjetado, sessao]);
  const api = useMemo(() => apiInjetada ?? apiAcesso(criarClienteApi({ baseUrl: API_URL, obterToken: () => sessao.ler() })), [apiInjetada, sessao]);
  const [estado, setEstado] = useState<EstadoSessao>({ tipo: 'carregando' });
  const { lembrarDestino, consumirDestino } = useDestinoGuardado();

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

  const valor = useMemo(
    () => ({ estado, api, requisitar, sessao, cofre, entrou, sair, excluirConta, lembrarDestino, consumirDestino }),
    [estado, api, requisitar, sessao, cofre, entrou, sair, excluirConta, lembrarDestino, consumirDestino],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSessao(): ValorSessao {
  const sessao = useContext(Contexto);
  if (!sessao) throw new Error('useSessao precisa estar dentro de <ProvedorSessao>.');
  return sessao;
}
