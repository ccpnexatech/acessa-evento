/**
 * Estado do leitor por ponto: pacote do evento, ponto escolhido, fila de
 * leituras e sincronização. Depois do primeiro pacote, tudo funciona sem internet.
 */
import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Requisitor } from '../../shared/api/cliente';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useEscolhaGuardada } from '../../shared/hooks/useEscolhaGuardada';
import { usePacoteDoPortao } from '../../shared/portao/usePacoteDoPortao';
import { registrarLeitor } from '../../shared/sessao/dadosDaEquipe';
import { verificadorNoble } from '../../shared/portao/verificador';
import { FilaLeituras } from './fila';
import { comMeiaConferida, falhaDaConferencia, leituraParaFila } from './registro';
import type { ConferenciaDaMeia } from './registro';
import { avaliarCredencial, avaliarLeitura } from './leitura';
import type { Credencial, PacoteAcessos, Ponto, ResultadoLeitura } from './modelo';
import type { ConexaoDoPortao } from '../../shared/portao/fila';

export interface ValorLeitor {
  readonly pacote: PacoteAcessos | null;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly conexao: ConexaoDoPortao;
  readonly naFila: number;
  readonly ponto: Ponto | null;
  readonly escolherPonto: (id: string) => void;
  readonly atualizar: () => Promise<void>;
  /** Lê um QR, decide sem internet e põe a leitura (liberada ou barrada) na fila. */
  readonly ler: (texto: string) => Promise<ResultadoLeitura>;
  /** Liberação à mão, depois de conferir documento com foto. */
  readonly liberarManual: (credencial: Credencial) => Promise<ResultadoLeitura>;
  /** Marca a meia-entrada como conferida ou não apresentada (precisa de internet). */
  readonly conferirMeia: (meiaId: string, resultado: 'confirmada' | 'recusada') => Promise<string | null>;
}

const Contexto = createContext<ValorLeitor | null>(null);

interface Props {
  readonly slug: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly gerarId: () => string;
  readonly agora?: () => number;
  readonly children: ReactNode;
}

export function ProvedorLeitor({ slug, requisitar, cofre, gerarId, agora = Date.now, children }: Props) {
  const fila = useMemo(() => new FilaLeituras(cofre, slug), [cofre, slug]);
  const { pacote, setPacote, carregando, erro, conexao, naFila, contarFila, enviar, atualizar } = usePacoteDoPortao<PacoteAcessos>({ slug, modulo: 'acessos', requisitar, cofre, fila, falhaAoEnviar: 'Não foi possível enviar as leituras.' });
  const [pontoId, escolherPonto] = useEscolhaGuardada(cofre, `acessos-${slug}-ponto`, null);
  const verificador = useMemo(() => verificadorNoble(pacote?.chaves ?? []), [pacote]);
  const ponto = useMemo(() => pacote?.pontos.find((candidato) => candidato.id === pontoId) ?? null, [pacote, pontoId]);

  // Registra o evento para que Sair saiba o que apagar deste aparelho.
  useEffect(() => {
    void registrarLeitor(cofre, slug).catch(() => undefined);
  }, [cofre, slug]);

  const registrar = useCallback(async (resultadoLeitura: ResultadoLeitura, metodo: 'qr' | 'manual') => {
    const leitura = ponto ? leituraParaFila(resultadoLeitura, ponto, { id: gerarId(), feitoEm: new Date(agora()).toISOString(), metodo }) : null;
    if (!leitura) return resultadoLeitura;
    await fila.adicionar(leitura);
    contarFila();
    void enviar();
    return resultadoLeitura;
  }, [ponto, fila, gerarId, agora, contarFila, enviar]);

  const ler = useCallback(async (texto: string): Promise<ResultadoLeitura> => {
    if (!pacote || !ponto) return { tipo: 'invalido', motivo: 'formato' };
    return registrar(avaliarLeitura(texto, ponto, pacote, verificador, fila.feitas, agora()), 'qr');
  }, [pacote, ponto, verificador, fila, agora, registrar]);

  const liberarManual = useCallback(async (credencial: Credencial): Promise<ResultadoLeitura> => {
    if (!pacote || !ponto) return { tipo: 'invalido', motivo: 'formato' };
    return registrar(avaliarCredencial(credencial, ponto, pacote, fila.feitas, agora()), 'manual');
  }, [pacote, ponto, fila, agora, registrar]);

  const conferirMeia = useCallback(async (meiaId: string, resultado: ConferenciaDaMeia): Promise<string | null> => {
    try {
      await requisitar('POST', `/acessos/${encodeURIComponent(slug)}/meias/${meiaId}/conferir`, { corpo: { resultado } });
      setPacote((anterior) => (anterior ? comMeiaConferida(anterior, meiaId, resultado) : anterior));
      return null;
    } catch (falha) {
      return falhaDaConferencia(falha);
    }
  }, [requisitar, slug, setPacote]);

  const valor = useMemo<ValorLeitor>(
    () => ({ pacote, carregando, erro, conexao, naFila, ponto, escolherPonto, atualizar, ler, liberarManual, conferirMeia }),
    [pacote, carregando, erro, conexao, naFila, ponto, escolherPonto, atualizar, ler, liberarManual, conferirMeia],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useLeitor(): ValorLeitor {
  const leitor = useContext(Contexto);
  if (!leitor) throw new Error('useLeitor precisa estar dentro de <ProvedorLeitor>.');
  return leitor;
}
