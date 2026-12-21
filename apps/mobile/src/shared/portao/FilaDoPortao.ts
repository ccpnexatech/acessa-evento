/**
 * Fila do aparelho da equipe, guardada no Cofre: check-ins do credenciamento
 * e leituras do leitor por ponto. Cada item tem id próprio, então reenviar
 * depois de uma queda nunca duplica. O histórico local reconhece quem já
 * passou por este aparelho.
 */
import type { Requisitor } from '../api/cliente';
import { lerJson } from '../armazenamento/cofre';
import type { Cofre } from '../armazenamento/cofre';

export const LOTE = 200;

interface Configuracao {
  /** Onde a fila fica no cofre. */
  readonly chave: string;
  /** Módulo da API (`credenciamento`, `acessos`) e nome da lista no corpo (`checkins`, `leituras`). */
  readonly modulo: string;
  readonly lista: string;
  /** Nome do histórico no arquivo salvo (`feitos`, `feitas`), para ler o que já estava guardado. */
  readonly historico: string;
}

export class FilaDoPortao<Item extends { readonly id: string }> {
  readonly #cofre: Cofre;
  readonly #configuracao: Configuracao;
  #pendentes: Item[] = [];
  #historico: Item[] = [];

  constructor(cofre: Cofre, configuracao: Configuracao) {
    this.#cofre = cofre;
    this.#configuracao = configuracao;
  }

  get pendentes(): readonly Item[] {
    return this.#pendentes;
  }

  get historico(): readonly Item[] {
    return this.#historico;
  }

  async carregar(): Promise<void> {
    const salvo = await lerJson<Record<string, Item[] | undefined>>(this.#cofre, this.#configuracao.chave);
    this.#pendentes = salvo?.pendentes ?? [];
    this.#historico = salvo?.[this.#configuracao.historico] ?? [];
  }

  async #salvar(): Promise<void> {
    await this.#cofre.gravar(this.#configuracao.chave, JSON.stringify({ pendentes: this.#pendentes, [this.#configuracao.historico]: this.#historico }));
  }

  /** Grava antes de responder: se o app fechar, o item não se perde. */
  async adicionar(item: Item): Promise<void> {
    this.#pendentes = [...this.#pendentes, item];
    this.#historico = [...this.#historico, item];
    await this.#salvar();
  }

  /** Envia em lotes; qualquer falha (sem rede, erro do servidor, papel perdido) para e mantém o resto. */
  async sincronizar(requisitar: Requisitor, slug: string): Promise<number> {
    const { modulo, lista } = this.#configuracao;
    let enviados = 0;
    while (this.#pendentes.length) {
      const lote = this.#pendentes.slice(0, LOTE);
      await requisitar('POST', `/${modulo}/${encodeURIComponent(slug)}/${lista}`, { corpo: { [lista]: lote } });
      const ids = new Set(lote.map((enviado) => enviado.id));
      this.#pendentes = this.#pendentes.filter((item) => !ids.has(item.id));
      enviados += lote.length;
      await this.#salvar();
    }
    return enviados;
  }

  async limpar(): Promise<void> {
    this.#pendentes = [];
    this.#historico = [];
    await this.#cofre.apagar(this.#configuracao.chave);
  }
}
