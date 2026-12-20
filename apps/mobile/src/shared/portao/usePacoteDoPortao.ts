/**
 * Pacote do evento no aparelho da equipe (lista e chaves) e a fila do portão:
 * abre com a cópia guardada, envia o que ficou na fila e baixa a lista nova.
 * O leitor por ponto e o credenciamento usam o mesmo ciclo.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Requisitor } from '../api/cliente';
import { ErroApi, falhaTemporaria } from '../api/cliente';
import { lerJson } from '../armazenamento/cofre';
import type { Cofre } from '../armazenamento/cofre';
import type { ConexaoDoPortao } from './fila';
import { useTentarDeNovo } from '../hooks/useTentarDeNovo';

export interface FilaDoPortao {
  readonly pendentes: readonly unknown[];
  carregar(): Promise<void>;
  sincronizar(requisitar: Requisitor, slug: string): Promise<number>;
}

interface Opcoes {
  readonly slug: string;
  /** `acessos` ou `credenciamento`: o pacote vem de `/<modulo>/<slug>/pacote` e é guardado com esse prefixo. */
  readonly modulo: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly fila: FilaDoPortao;
  /** Erro mostrado quando o servidor recusa a fila (sem ser falta de internet). */
  readonly falhaAoEnviar: string;
}

export function usePacoteDoPortao<Pacote>({ slug, modulo, requisitar, cofre, fila, falhaAoEnviar }: Opcoes) {
  const chavePacote = `${modulo}-${slug}-pacote`;
  const [pacote, setPacote] = useState<Pacote | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [conexao, setConexao] = useState<ConexaoDoPortao>('sincronizando');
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
  }, [fila, requisitar, slug, falhaAoEnviar]);

  const baixar = useCallback(async () => {
    try {
      const respostaHttp = await requisitar<Pacote>('GET', `/${modulo}/${encodeURIComponent(slug)}/pacote`);
      if (!respostaHttp.dados) throw new Error('Resposta vazia do servidor.');
      setPacote(respostaHttp.dados);
      setErro(null);
      setConexao('online');
      await cofre.gravar(chavePacote, JSON.stringify(respostaHttp.dados));
    } catch (falha) {
      if (falhaTemporaria(falha)) setConexao('offline');
      else setErro(falha instanceof Error ? falha.message : 'Não foi possível baixar a lista.');
    } finally {
      setCarregando(false);
    }
  }, [requisitar, modulo, slug, cofre, chavePacote]);

  // Primeiro o que ficou na fila, depois a lista nova: assim ela já vem com essas leituras.
  const atualizar = useCallback(async () => {
    await enviar();
    await baixar();
  }, [enviar, baixar]);

  useEffect(() => {
    let vivo = true;
    void (async () => {
      const [salvo] = await Promise.all([lerJson<Pacote>(cofre, chavePacote), fila.carregar()]);
      if (!vivo) return;
      if (salvo) {
        setPacote(salvo);
        setCarregando(false);
      }
      setNaFila(fila.pendentes.length);
      await atualizar();
    })();
    return () => {
      vivo = false;
    };
  }, [cofre, chavePacote, fila, atualizar]);

  // Volta a enviar ao abrir o app e, com leituras na fila e sem internet, a cada 30 segundos.
  useTentarDeNovo(enviar, naFila > 0 && conexao === 'offline');
  return { pacote, setPacote, carregando, erro, conexao, naFila, contarFila, enviar, baixar, atualizar };
}
