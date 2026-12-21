/**
 * Offline-first sem biblioteca (ADR 0018): a agenda aparece com o que está salvo
 * na hora e se atualiza pela rede com ETag (304 = nada mudou, sem baixar de novo).
 * Os favoritos ficam em favoritosOffline.ts.
 */
import { ErroApi } from '../../shared/api/cliente';
import type { Requisitor } from '../../shared/api/cliente';
import { lerJson } from '../../shared/armazenamento/cofre';
import type { Cofre } from '../../shared/armazenamento/cofre';
import type { Agenda } from './modelo';

export interface AgendaSalva {
  readonly agenda: Agenda;
  readonly salvaEm: string;
}

export class AgendaOffline {
  readonly #requisitar: Requisitor;
  readonly #cofre: Cofre;
  readonly #relogio: () => Date;

  constructor(requisitar: Requisitor, cofre: Cofre, relogio: () => Date = () => new Date()) {
    this.#requisitar = requisitar;
    this.#cofre = cofre;
    this.#relogio = relogio;
  }

  #chave = (slug: string): string => `agenda-${slug}`;

  salva(slug: string): Promise<AgendaSalva | null> {
    return lerJson<AgendaSalva>(this.#cofre, this.#chave(slug));
  }

  /** Busca na rede; devolve a agenda nova ou a salva (quando 304). Lança ErroApi sem conexão. */
  async sincronizar(slug: string): Promise<AgendaSalva> {
    const salva = await this.salva(slug);
    const respostaHttp = await this.#requisitar<Agenda>('GET', `/eventos/${slug}/agenda`, {
      cabecalhos: salva ? { 'if-none-match': `"${salva.agenda.versao}"` } : {},
    });
    const agenda = respostaHttp.status === 304 && salva ? salva.agenda : respostaHttp.dados;
    if (!agenda) throw new ErroApi(respostaHttp.status, 'resposta_vazia', 'A agenda veio vazia. Tente de novo.');
    const nova: AgendaSalva = { agenda, salvaEm: this.#relogio().toISOString() };
    await this.#cofre.gravar(this.#chave(slug), JSON.stringify(nova));
    return nova;
  }
}
