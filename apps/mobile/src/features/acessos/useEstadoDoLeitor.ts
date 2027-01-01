/** Junta o pacote do evento, o ponto escolhido, a fila e as ações do leitor num valor só. */
import { useCallback, useEffect, useMemo } from 'react';
import type { Requisitor } from '../../shared/api/cliente';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useEscolhaGuardada } from '../../shared/hooks/useEscolhaGuardada';
import { usePacoteDoPortao } from '../../shared/portao/usePacoteDoPortao';
import { registrarLeitor } from '../../shared/sessao/dadosDaEquipe';
import { quantosEntraram } from './pontos';
import { FilaLeituras } from './fila';
import type { PacoteAcessos } from './modelo';
import type { ValorLeitor } from './ProvedorLeitor';
import { useConferenciaDaMeia } from './useConferenciaDaMeia';
import { useLeiturasDoPonto } from './useLeiturasDoPonto';

export interface EntradaDoLeitor {
  readonly slug: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly gerarId: () => string;
  readonly agora?: () => number;
}

export function useEstadoDoLeitor({ slug, requisitar, cofre, gerarId, agora = Date.now }: EntradaDoLeitor): ValorLeitor {
  const fila = useMemo(() => new FilaLeituras(cofre, slug), [cofre, slug]);
  const portao = usePacoteDoPortao<PacoteAcessos>({ slug, modulo: 'acessos', requisitar, cofre, fila, falhaAoEnviar: 'Não foi possível enviar as leituras.' });
  const { pacote, setPacote, carregando, erro, conexao, naFila, contarFila, enviar, atualizar } = portao;
  const [pontoId, escolherPonto] = useEscolhaGuardada(cofre, `acessos-${slug}-ponto`, null);
  const ponto = useMemo(() => pacote?.pontos.find((candidato) => candidato.id === pontoId) ?? null, [pacote, pontoId]);
  // naFila entra nas dependências: muda a cada leitura, e com ela o histórico local.
  const entraram = useMemo(() => quantosEntraram(pacote?.credenciais ?? [], fila.feitas), [pacote, fila, naFila]);
  const aoEnfileirar = useCallback(() => { contarFila(); void enviar(); }, [contarFila, enviar]);
  const { ler, liberarManual } = useLeiturasDoPonto({ pacote, ponto, fila, gerarId, agora, aoEnfileirar });
  const conferirMeia = useConferenciaDaMeia(requisitar, slug, setPacote);
  // Registra o evento para que Sair saiba o que apagar deste aparelho.
  useEffect(() => {
    void registrarLeitor(cofre, slug).catch(() => undefined);
  }, [cofre, slug]);
  return useMemo(
    () => ({ pacote, carregando, erro, conexao, naFila, entraram, ponto, escolherPonto, atualizar, ler, liberarManual, conferirMeia }),
    [pacote, carregando, erro, conexao, naFila, entraram, ponto, escolherPonto, atualizar, ler, liberarManual, conferirMeia],
  );
}
