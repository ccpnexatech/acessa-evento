/**
 * Quem está usando o app e com quais serviços (API, armazenamento).
 * As rotas leem daqui; testes injetam versões falsas pelas props.
 */
import { createContext, useContext, useMemo } from 'react';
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
import type { EstadoSessao } from './restauracao';
import { useEstadoDaSessao } from './useEstadoDaSessao';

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
  const { estado, entrou, sair, excluirConta } = useEstadoDaSessao(api, sessao, cofre);
  const { lembrarDestino, consumirDestino } = useDestinoGuardado();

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
