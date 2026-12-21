/** Ler um QR e liberar à mão no ponto escolhido: decide sem internet e põe a leitura na fila. */
import { useCallback, useMemo } from 'react';
import { verificadorNoble } from '../../shared/portao/verificador';
import type { FilaLeituras } from './fila';
import { avaliarCredencial, avaliarLeitura } from './leitura';
import type { Credencial, PacoteAcessos, Ponto, ResultadoLeitura } from './modelo';
import { leituraParaFila } from './registro';

interface Entrada {
  readonly pacote: PacoteAcessos | null;
  readonly ponto: Ponto | null;
  readonly fila: FilaLeituras;
  readonly gerarId: () => string;
  readonly agora: () => number;
  /** Depois de pôr na fila: conta de novo e tenta enviar. */
  readonly aoEnfileirar: () => void;
}

const SEM_PONTO: ResultadoLeitura = { tipo: 'invalido', motivo: 'formato' };

export function useLeiturasDoPonto({ pacote, ponto, fila, gerarId, agora, aoEnfileirar }: Entrada) {
  const verificador = useMemo(() => verificadorNoble(pacote?.chaves ?? []), [pacote]);
  const registrar = useCallback(async (resultado: ResultadoLeitura, metodo: 'qr' | 'manual') => {
    const leitura = ponto ? leituraParaFila(resultado, ponto, { id: gerarId(), feitoEm: new Date(agora()).toISOString(), metodo }) : null;
    if (leitura) {
      await fila.adicionar(leitura);
      aoEnfileirar();
    }
    return resultado;
  }, [ponto, fila, gerarId, agora, aoEnfileirar]);

  const ler = useCallback(async (texto: string): Promise<ResultadoLeitura> => {
    if (!pacote || !ponto) return SEM_PONTO;
    return registrar(avaliarLeitura(texto, ponto, pacote, verificador, fila.feitas, agora()), 'qr');
  }, [pacote, ponto, verificador, fila, agora, registrar]);

  const liberarManual = useCallback(async (credencial: Credencial): Promise<ResultadoLeitura> => {
    if (!pacote || !ponto) return SEM_PONTO;
    return registrar(avaliarCredencial(credencial, ponto, pacote, fila.feitas, agora()), 'manual');
  }, [pacote, ponto, fila, agora, registrar]);

  return { ler, liberarManual };
}
