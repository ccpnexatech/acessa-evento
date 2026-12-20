/**
 * O que o leitor guarda depois de decidir: a leitura que vai para a fila e a
 * meia-entrada conferida. Regras puras, sem React e sem I/O.
 */
import { falhaTemporaria } from '../../shared/api/cliente';
import type { LeituraLocal, PacoteAcessos, Ponto, ResultadoLeitura } from './modelo';

interface Carimbo {
  readonly id: string;
  readonly feitoEm: string;
  readonly metodo: LeituraLocal['metodo'];
}

/** "Já entrou" e QR inválido não viram leitura; liberada e barrada, sim: a organização vê onde a regra atrapalha. */
export function leituraParaFila(resultado: ResultadoLeitura, ponto: Ponto, { id, feitoEm, metodo }: Carimbo): LeituraLocal | null {
  if (resultado.tipo !== 'liberado' && resultado.tipo !== 'negado') return null;
  const liberado = resultado.tipo === 'liberado';
  return {
    id, credencialId: resultado.credencial.id, pontoId: ponto.id, sentido: 'entrada', resultado: liberado ? 'liberado' : 'negado', metodo, feitoEm,
    // Liberação à mão só depois de conferir documento com foto.
    ...(metodo === 'manual' && liberado ? { documentoConferido: true as const } : {}),
  };
}

export type ConferenciaDaMeia = 'confirmada' | 'recusada';

export const comMeiaConferida = (pacote: PacoteAcessos, meiaId: string, resultado: ConferenciaDaMeia): PacoteAcessos =>
  ({ ...pacote, meias: pacote.meias.map((meia) => (meia.id === meiaId ? { ...meia, resultado } : meia)) });

export const falhaDaConferencia = (falha: unknown): string => {
  if (falhaTemporaria(falha)) return 'Sem internet: a conferência não foi registrada. Anote e registre quando a conexão voltar.';
  return falha instanceof Error ? falha.message : 'Não foi possível registrar.';
};
