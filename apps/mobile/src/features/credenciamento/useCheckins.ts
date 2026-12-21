/** Ler um QR e fazer o check-in à mão: decide sem internet e, se vale, põe na fila. */
import { useCallback, useMemo } from 'react';
import { verificadorNoble } from '../../shared/portao/verificador';
import type { FilaCheckins } from './fila';
import { avaliarIngresso, avaliarLeitura } from './leitura';
import type { Pacote, Resultado } from './modelo';

interface Entrada {
  readonly pacote: Pacote | null;
  readonly portao: string;
  readonly fila: FilaCheckins;
  readonly gerarId: () => string;
  readonly agora: () => number;
  /** Depois de pôr na fila: conta de novo e tenta enviar. */
  readonly aoEnfileirar: () => void;
}

const SEM_LISTA: Resultado = { tipo: 'invalido', motivo: 'formato' };

export function useCheckins({ pacote, portao, fila, gerarId, agora, aoEnfileirar }: Entrada) {
  const verificador = useMemo(() => verificadorNoble(pacote?.chaves ?? []), [pacote]);
  const registrar = useCallback(async (ingressoId: string, metodo: 'qr' | 'manual') => {
    const feitoEm = new Date(agora()).toISOString();
    // Check-in à mão só depois de conferir documento com foto.
    await fila.adicionar({ id: gerarId(), ingressoId, portao: portao.trim() || 'Portão 1', metodo, feitoEm, ...(metodo === 'manual' ? { documentoConferido: true as const } : {}) });
    aoEnfileirar();
  }, [fila, gerarId, portao, agora, aoEnfileirar]);

  const ler = useCallback(async (texto: string): Promise<Resultado> => {
    if (!pacote) return SEM_LISTA;
    const resultado = avaliarLeitura(texto, pacote, verificador, fila.feitos, agora());
    if (resultado.tipo === 'valido') await registrar(resultado.ingressoId, 'qr');
    return resultado;
  }, [pacote, verificador, fila, agora, registrar]);

  const checkinManual = useCallback(async (ingressoId: string): Promise<Resultado> => {
    if (!pacote) return SEM_LISTA;
    const resultado = avaliarIngresso(ingressoId, pacote, fila.feitos);
    if (resultado.tipo === 'valido') await registrar(ingressoId, 'manual');
    return resultado;
  }, [pacote, fila, registrar]);

  return { ler, checkinManual };
}
