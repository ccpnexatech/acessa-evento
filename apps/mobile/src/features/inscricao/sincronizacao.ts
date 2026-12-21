/**
 * Cópia da vitrine no aparelho (ADR 0048): o Explorar abre sem internet com
 * a última lista completa que baixou, e os filtros valem sobre essa cópia.
 */
import { semRede } from '../../shared/api/cliente';
import { lerJson } from '../../shared/armazenamento/cofre';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { ApiInscricao } from './api';
import { filtrarLocal, temFiltro } from './filtrosDaVitrine';
import type { FiltrosEventos } from './filtrosDaVitrine';
import type { ResumoEvento } from './modelo';

export const CHAVE_VITRINE = 'vitrine-eventos';

interface Copia {
  readonly eventos: ResumoEvento[];
  readonly salvaEm: string;
}

export interface Vitrine {
  readonly eventos: ResumoEvento[];
  /** Quando a cópia mostrada foi salva; nulo quando a lista veio da internet agora. */
  readonly salvaEm: string | null;
}

export async function eventosComCopia(api: Pick<ApiInscricao, 'eventos'>, cofre: Cofre, filtros: FiltrosEventos = {}, agora: () => Date = () => new Date()): Promise<Vitrine> {
  try {
    const eventos = await api.eventos(filtros);
    // Só a lista sem filtro vira cópia: é ela que os filtros recortam depois.
    if (!temFiltro(filtros)) {
      const copia: Copia = { eventos, salvaEm: agora().toISOString() };
      await cofre.gravar(CHAVE_VITRINE, JSON.stringify(copia)).catch(() => undefined);
    }
    return { eventos, salvaEm: null };
  } catch (erro) {
    if (!semRede(erro)) throw erro;
    const copia = await lerJson<Copia>(cofre, CHAVE_VITRINE);
    if (!copia || !Array.isArray(copia.eventos)) throw erro;
    return { eventos: filtrarLocal(copia.eventos, filtros), salvaEm: copia.salvaEm };
  }
}
