/**
 * Favoritos offline (ADR 0018): marca na hora, guarda numa fila e envia quando der.
 * PUT e DELETE são idempotentes, então repetir a fila é seguro.
 */
import { falhaTemporaria } from '../../shared/api/cliente';
import type { Requisitor } from '../../shared/api/cliente';
import { lerJson } from '../../shared/armazenamento/cofre';
import type { Cofre } from '../../shared/armazenamento/cofre';
import { alternarNoEstado, SEM_FAVORITOS } from './favoritas';
import type { EstadoFavoritos } from './favoritas';

export class FavoritosOffline {
  readonly #requisitar: Requisitor;
  readonly #cofre: Cofre;
  readonly #chave: string;
  readonly #slug: string;
  #estado: EstadoFavoritos = SEM_FAVORITOS;
  #carregado = false;

  constructor(requisitar: Requisitor, cofre: Cofre, slug: string) {
    [this.#requisitar, this.#cofre, this.#slug, this.#chave] = [requisitar, cofre, slug, `favoritos-${slug}`];
  }

  get pendentes(): number {
    return this.#estado.fila.length;
  }

  async carregar(): Promise<ReadonlySet<string>> {
    if (!this.#carregado) {
      this.#estado = (await lerJson<EstadoFavoritos>(this.#cofre, this.#chave)) ?? SEM_FAVORITOS;
      this.#carregado = true;
    }
    return new Set(this.#estado.ids);
  }

  async alternar(atividadeId: string): Promise<ReadonlySet<string>> {
    await this.carregar();
    return this.#guardar(alternarNoEstado(this.#estado, atividadeId));
  }

  /**
   * Envia a fila e, se tudo foi, traz a lista do servidor (vale o que está lá).
   * Sem conexão, para no primeiro erro e mantém o resto para a próxima vez.
   */
  async sincronizar(): Promise<ReadonlySet<string>> {
    await this.carregar();
    for (const pedido of this.#estado.fila) {
      try {
        await this.#requisitar(pedido.marcar ? 'PUT' : 'DELETE', `/favoritos/${pedido.atividadeId}`);
      } catch (falha) {
        if (falhaTemporaria(falha)) throw falha;
        // 404: a atividade saiu da agenda; 401: a sessão acabou. Nos dois, descartar o pedido.
      }
      await this.#guardar({ ...this.#estado, fila: this.#estado.fila.slice(1) });
    }
    const resposta = await this.#requisitar<{ atividades: string[] }>('GET', `/eventos/${this.#slug}/favoritos`);
    return this.#guardar({ ids: resposta.dados?.atividades ?? [], fila: [] });
  }

  async #guardar(estado: EstadoFavoritos): Promise<ReadonlySet<string>> {
    this.#estado = estado;
    await this.#cofre.gravar(this.#chave, JSON.stringify(estado));
    return new Set(estado.ids);
  }
}
