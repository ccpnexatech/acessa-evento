/** Junta o pacote do evento, o portão, a fila e as ações do credenciamento num valor só. */
import { useCallback, useMemo } from 'react';
import type { Requisitor } from '../../shared/api/cliente';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useEscolhaGuardada } from '../../shared/hooks/useEscolhaGuardada';
import { usePacoteDoPortao } from '../../shared/portao/usePacoteDoPortao';
import { FilaCheckins } from './fila';
import { primeiroCheckin } from './leitura';
import type { Pacote } from './modelo';
import type { ValorCredenciamento } from './ProvedorCredenciamento';
import { useCheckins } from './useCheckins';

export interface EntradaDoCredenciamento {
  readonly slug: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly gerarId: () => string;
  readonly agora?: () => number;
}

export function useEstadoDoCredenciamento({ slug, requisitar, cofre, gerarId, agora = Date.now }: EntradaDoCredenciamento): ValorCredenciamento {
  const fila = useMemo(() => new FilaCheckins(cofre, slug), [cofre, slug]);
  const { pacote, carregando, erro, conexao, naFila, contarFila, enviar: sincronizar, baixar: baixarPacote } =
    usePacoteDoPortao<Pacote>({ slug, modulo: 'credenciamento', requisitar, cofre, fila, falhaAoEnviar: 'Não foi possível enviar os check-ins.' });
  const [portao, definirPortao] = useEscolhaGuardada(cofre, 'credenciamento-portao', 'Portão 1');
  const aoEnfileirar = useCallback(() => { contarFila(); void sincronizar(); }, [contarFila, sincronizar]);
  const { ler, checkinManual } = useCheckins({ pacote, portao, fila, gerarId, agora, aoEnfileirar });
  // naFila entra nas dependências: muda a cada check-in, e com ele o histórico local.
  const primeiraEntrada = useCallback((id: string) => (pacote ? primeiroCheckin(id, pacote, fila.feitos) : null), [pacote, fila, naFila]);
  return useMemo(
    () => ({ pacote, carregando, erro, conexao, naFila, primeiraEntrada, portao, definirPortao, baixarPacote, sincronizar, ler, checkinManual }),
    [pacote, carregando, erro, conexao, naFila, primeiraEntrada, portao, definirPortao, baixarPacote, sincronizar, ler, checkinManual],
  );
}
