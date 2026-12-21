/**
 * Pacote do evento no aparelho da equipe (lista e chaves) e a fila do portão:
 * abre com a cópia guardada, envia o que ficou na fila e baixa a lista nova.
 * O leitor por ponto e o credenciamento usam o mesmo ciclo.
 */
import { useCallback, useEffect, useMemo } from 'react';
import type { Requisitor } from '../api/cliente';
import type { Cofre } from '../armazenamento/cofre';
import { useTentarDeNovo } from '../hooks/useTentarDeNovo';
import { pacoteGuardado } from './pacote';
import { useBaixaDoPacote } from './useBaixaDoPacote';
import { useEnvioDaFila } from './useEnvioDaFila';
import type { FilaQueEnvia } from './useEnvioDaFila';

interface Opcoes {
  readonly slug: string;
  /** `acessos` ou `credenciamento`: de onde vem o pacote e o prefixo da cópia guardada. */
  readonly modulo: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly fila: FilaQueEnvia;
  readonly falhaAoEnviar: string;
}

export function usePacoteDoPortao<Pacote>({ slug, modulo, requisitar, cofre, fila, falhaAoEnviar }: Opcoes) {
  const onde = useMemo(() => ({ requisitar, cofre, modulo, slug }), [requisitar, cofre, modulo, slug]);
  const { pacote, setPacote, carregando, setCarregando, erro, setErro, conexao, setConexao, baixar } = useBaixaDoPacote<Pacote>(onde);
  const { naFila, contarFila, enviar } = useEnvioDaFila({ fila, requisitar, slug, falhaAoEnviar, setConexao, setErro });

  // Primeiro o que ficou na fila, depois a lista nova: assim ela já vem com essas leituras.
  const atualizar = useCallback(async () => {
    await enviar();
    await baixar();
  }, [enviar, baixar]);

  useEffect(() => {
    let vivo = true;
    void Promise.all([pacoteGuardado<Pacote>(onde), fila.carregar()]).then(async ([salvo]) => {
      if (!vivo) return;
      if (salvo) {
        setPacote(salvo);
        setCarregando(false);
      }
      contarFila();
      await atualizar();
    });
    return () => {
      vivo = false;
    };
  }, [onde, fila, contarFila, atualizar]);

  // Volta a enviar ao abrir o app e, com leituras na fila e sem internet, a cada 30 segundos.
  useTentarDeNovo(enviar, naFila > 0 && conexao === 'offline');
  return { pacote, setPacote, carregando, erro, conexao, naFila, contarFila, enviar, baixar, atualizar };
}
