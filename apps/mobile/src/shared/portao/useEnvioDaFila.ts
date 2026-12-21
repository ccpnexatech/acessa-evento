/** Envio da fila do portão: um envio por vez, conta o que falta e diz como ficou a conexão. */
import { useCallback, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Requisitor } from '../api/cliente';
import { ErroApi, falhaTemporaria } from '../api/cliente';
import type { ConexaoDoPortao } from './fila';

export interface FilaQueEnvia {
  readonly pendentes: readonly unknown[];
  carregar(): Promise<void>;
  sincronizar(requisitar: Requisitor, slug: string): Promise<number>;
}

interface Entrada {
  readonly fila: FilaQueEnvia;
  readonly requisitar: Requisitor;
  readonly slug: string;
  /** Erro mostrado quando o servidor recusa a fila (sem ser falta de internet). */
  readonly falhaAoEnviar: string;
  readonly setConexao: Dispatch<SetStateAction<ConexaoDoPortao>>;
  readonly setErro: Dispatch<SetStateAction<string | null>>;
}

export function useEnvioDaFila({ fila, requisitar, slug, falhaAoEnviar, setConexao, setErro }: Entrada) {
  const [naFila, setNaFila] = useState(0);
  const ocupado = useRef(false);
  const contarFila = useCallback(() => setNaFila(fila.pendentes.length), [fila]);
  const enviar = useCallback(async () => {
    if (ocupado.current) return;
    ocupado.current = true;
    if (fila.pendentes.length) setConexao('sincronizando');
    try {
      await fila.sincronizar(requisitar, slug);
      setConexao('online');
      setErro(null);
    } catch (falha) {
      setConexao('offline');
      if (!falhaTemporaria(falha)) setErro(falha instanceof ErroApi ? falha.message : falhaAoEnviar);
    } finally {
      setNaFila(fila.pendentes.length);
      ocupado.current = false;
    }
  }, [fila, requisitar, slug, falhaAoEnviar, setConexao, setErro]);
  return { naFila, contarFila, enviar };
}
