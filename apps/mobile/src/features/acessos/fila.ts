/** Fila de leituras do leitor por ponto: a fila do portão com a rota e o nome de cada leitura. */
import type { Cofre } from '../../shared/armazenamento/cofre';
import { FilaDoPortao } from '../../shared/portao/FilaDoPortao';
import type { LeituraLocal } from './modelo';

export class FilaLeituras extends FilaDoPortao<LeituraLocal> {
  constructor(cofre: Cofre, slug: string) {
    super(cofre, { chave: `acessos-${slug}-fila`, modulo: 'acessos', lista: 'leituras', historico: 'feitas' });
  }

  /** Leituras já feitas neste aparelho. */
  get feitas(): readonly LeituraLocal[] {
    return this.historico;
  }
}
