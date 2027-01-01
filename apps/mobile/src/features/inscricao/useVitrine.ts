/** Carga da lista de eventos; com o cofre, abre sem internet com a última cópia (ADR 0048). */
import type { Cofre } from '../../shared/armazenamento/cofre';
import { useCarga } from '../../shared/hooks/useCarga';
import type { ApiInscricao } from './api';
import { eventosComCopia } from './sincronizacao';
import type { Vitrine } from './sincronizacao';

export function useVitrine(api: ApiInscricao, cofre?: Cofre) {
  const { dados, carregando, erro, recarregar } = useCarga(
    (): Promise<Vitrine> => (cofre ? eventosComCopia(api, cofre) : api.eventos().then((eventos) => ({ eventos, salvaEm: null }))),
    [api, cofre],
  );
  return { eventos: dados?.eventos ?? null, salvaEm: dados?.salvaEm ?? null, carregando, erro, recarregar };
}
