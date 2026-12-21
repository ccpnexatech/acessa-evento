/** Fila de check-ins do credenciamento: a fila do portão com a rota e o nome de cada check-in. */
import type { Cofre } from '../../shared/armazenamento/cofre';
import { FilaDoPortao } from '../../shared/portao/FilaDoPortao';
import type { CheckinLocal } from './modelo';

export { LOTE } from '../../shared/portao/FilaDoPortao';

export class FilaCheckins extends FilaDoPortao<CheckinLocal> {
  constructor(cofre: Cofre, slug: string) {
    super(cofre, { chave: `credenciamento-${slug}-fila`, modulo: 'credenciamento', lista: 'checkins', historico: 'feitos' });
  }

  /** Check-ins já feitos neste aparelho. */
  get feitos(): readonly CheckinLocal[] {
    return this.historico;
  }
}
