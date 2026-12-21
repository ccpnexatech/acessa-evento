/**
 * Assistente offline: guarda a última versão e só baixa de novo quando a
 * organização publica outra (ETag "v<versão>"). As avaliações vão pela fila
 * de `avaliacoes.ts`.
 */
import type { Requisitor } from '../../shared/api/cliente';
import { lerJson } from '../../shared/armazenamento/cofre';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { enviarAvaliacoes, guardarAvaliacao } from './avaliacoes';
import type { Avaliacao } from './avaliacoes';
import type { Assistente } from './modelo';

export type { Avaliacao } from './avaliacoes';

export class AssistenteOffline {
  readonly #requisitar: Requisitor;
  readonly #cofre: Cofre;
  readonly #slug: string;

  constructor(requisitar: Requisitor, cofre: Cofre, slug: string) {
    this.#requisitar = requisitar;
    this.#cofre = cofre;
    this.#slug = slug;
  }

  salvo(): Promise<Assistente | null> {
    return lerJson<Assistente>(this.#cofre, `assistente-${this.#slug}`);
  }

  async sincronizar(): Promise<Assistente> {
    const salvo = await this.salvo();
    const respostaHttp = await this.#requisitar<Assistente>('GET', `/eventos/${encodeURIComponent(this.#slug)}/assistente`, {
      cabecalhos: salvo ? { 'if-none-match': `"v${salvo.versao}"` } : {},
    });
    if (respostaHttp.status === 304 && salvo) return salvo;
    if (!respostaHttp.dados) throw new Error('Resposta vazia do servidor.');
    await this.#cofre.gravar(`assistente-${this.#slug}`, JSON.stringify(respostaHttp.dados));
    return respostaHttp.dados;
  }

  /** Tenta enviar; sem internet, guarda para depois. Nunca falha para quem avaliou. */
  async avaliar(avaliacao: Avaliacao): Promise<void> {
    await guardarAvaliacao(this.#cofre, this.#slug, avaliacao);
    await this.enviarPendentes();
  }

  enviarPendentes(): Promise<number> {
    return enviarAvaliacoes(this.#requisitar, this.#cofre, this.#slug);
  }
}
