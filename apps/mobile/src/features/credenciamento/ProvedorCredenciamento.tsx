/**
 * Estado do aparelho da equipe: pacote do evento (lista + chaves públicas),
 * portão, fila de check-ins e sincronização. Tudo funciona sem internet
 * depois que o pacote foi baixado uma vez.
 */
import { createContext, useCallback, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Requisitor } from '../../shared/api/cliente';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useEscolhaGuardada } from '../../shared/hooks/useEscolhaGuardada';
import { usePacoteDoPortao } from '../../shared/portao/usePacoteDoPortao';
import { FilaCheckins } from './fila';
import { avaliarIngresso, avaliarLeitura, primeiroCheckin } from './leitura';
import type { Pacote, Resultado } from './modelo';
import { verificadorNoble } from '../../shared/portao/verificador';
import type { ConexaoDoPortao } from '../../shared/portao/fila';

export interface ValorCredenciamento {
  readonly pacote: Pacote | null;
  readonly carregando: boolean;
  readonly erro: string | null;
  readonly conexao: ConexaoDoPortao;
  readonly naFila: number;
  /** Primeira entrada conhecida, do servidor ou deste aparelho (relatório F7). */
  readonly primeiraEntrada: (ingressoId: string) => { readonly em: string; readonly portao: string } | null;
  readonly portao: string;
  readonly definirPortao: (texto: string) => void;
  readonly baixarPacote: () => Promise<void>;
  readonly sincronizar: () => Promise<void>;
  /** Lê um QR: decide offline e, se válido, põe o check-in na fila. */
  readonly ler: (texto: string) => Promise<Resultado>;
  /** Check-in manual depois de conferir documento com foto. */
  readonly checkinManual: (ingressoId: string) => Promise<Resultado>;
}

const Contexto = createContext<ValorCredenciamento | null>(null);

interface Props {
  readonly slug: string;
  readonly requisitar: Requisitor;
  readonly cofre: Cofre;
  readonly gerarId: () => string;
  readonly agora?: () => number;
  readonly children: ReactNode;
}

export function ProvedorCredenciamento({ slug, requisitar, cofre, gerarId, agora = Date.now, children }: Props) {
  const fila = useMemo(() => new FilaCheckins(cofre, slug), [cofre, slug]);
  const { pacote, carregando, erro, conexao, naFila, contarFila, enviar: sincronizar, baixar: baixarPacote } =
    usePacoteDoPortao<Pacote>({ slug, modulo: 'credenciamento', requisitar, cofre, fila, falhaAoEnviar: 'Não foi possível enviar os check-ins.' });
  const [portao, definirPortao] = useEscolhaGuardada(cofre, 'credenciamento-portao', 'Portão 1');
  const verificador = useMemo(() => verificadorNoble(pacote?.chaves ?? []), [pacote]);

  const registrar = useCallback(async (ingressoId: string, metodo: 'qr' | 'manual') => {
    await fila.adicionar({
      id: gerarId(),
      ingressoId,
      portao: portao.trim() || 'Portão 1',
      metodo,
      feitoEm: new Date(agora()).toISOString(),
      ...(metodo === 'manual' ? { documentoConferido: true as const } : {}),
    });
    contarFila();
    void sincronizar();
  }, [fila, gerarId, portao, agora, contarFila, sincronizar]);

  const ler = useCallback(async (texto: string): Promise<Resultado> => {
    if (!pacote) return { tipo: 'invalido', motivo: 'formato' };
    const resultado = avaliarLeitura(texto, pacote, verificador, fila.feitos, agora());
    if (resultado.tipo === 'valido') await registrar(resultado.ingressoId, 'qr');
    return resultado;
  }, [pacote, verificador, fila, agora, registrar]);

  const checkinManual = useCallback(async (ingressoId: string): Promise<Resultado> => {
    if (!pacote) return { tipo: 'invalido', motivo: 'formato' };
    const resultado = avaliarIngresso(ingressoId, pacote, fila.feitos);
    if (resultado.tipo === 'valido') await registrar(ingressoId, 'manual');
    return resultado;
  }, [pacote, fila, registrar]);

  // naFila entra nas dependências: muda a cada check-in, e com ele o histórico local.
  const primeiraEntrada = useCallback((id: string) => (pacote ? primeiroCheckin(id, pacote, fila.feitos) : null), [pacote, fila, naFila]);
  const valor = useMemo<ValorCredenciamento>(
    () => ({ pacote, carregando, erro, conexao, naFila, primeiraEntrada, portao, definirPortao, baixarPacote, sincronizar, ler, checkinManual }),
    [pacote, carregando, erro, conexao, naFila, primeiraEntrada, portao, definirPortao, baixarPacote, sincronizar, ler, checkinManual],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCredenciamento(): ValorCredenciamento {
  const credenciamento = useContext(Contexto);
  if (!credenciamento) throw new Error('useCredenciamento precisa estar dentro de <ProvedorCredenciamento>.');
  return credenciamento;
}
