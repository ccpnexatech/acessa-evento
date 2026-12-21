/** Casos de uso do assistente: ler a versão publicada, publicar e avaliar. */
import { ErroGrafo, eResposta, validarCanais, validarGrafo } from '../domain/grafo.ts';
import { objeto } from '../domain/campos.ts';
import type { Assistente } from '../domain/grafo.ts';
import { ErroAssistente } from './portas.ts';
import type { RepositorioAssistente } from './portas.ts';

export { ErroAssistente } from './portas.ts';
export type { CodigoErroAssistente, RepositorioAssistente } from './portas.ts';

export class AssistenteServico {
  readonly #repositorio: RepositorioAssistente;

  constructor(repositorio: RepositorioAssistente) {
    this.#repositorio = repositorio;
  }

  async #evento(slug: string, pessoaId: string | null): Promise<string> {
    const id = /^[a-z0-9-]{3,60}$/.test(slug) ? await this.#repositorio.eventoId(slug, pessoaId) : null;
    if (!id) throw new ErroAssistente('evento_inexistente', 'Evento não encontrado.');
    return id;
  }

  async atual(slug: string, pessoaId: string | null): Promise<Assistente> {
    const assistente = await this.#repositorio.atual(await this.#evento(slug, pessoaId), pessoaId);
    if (!assistente) throw new ErroAssistente('sem_assistente', 'A organização ainda não publicou o assistente deste evento.');
    return assistente;
  }

  async publicar(pessoaId: string, slug: string, corpo: unknown): Promise<number> {
    const eventoId = await this.#evento(slug, pessoaId);
    if (!(await this.#repositorio.podePublicar(pessoaId, eventoId))) throw new ErroAssistente('sem_papel', 'Só a organização do evento publica o assistente.');
    try {
      if (!objeto(corpo)) throw new ErroGrafo('Envie "grafo" e "canais".');
      return await this.#repositorio.publicar(pessoaId, eventoId, { grafo: validarGrafo(corpo['grafo']), canais: validarCanais(corpo['canais']) });
    } catch (falha) {
      if (falha instanceof ErroGrafo) throw new ErroAssistente('dados_invalidos', falha.message);
      throw falha;
    }
  }

  /** Sem pessoa: a avaliação não guarda quem respondeu (feature 05). */
  async avaliar(slug: string, corpo: unknown): Promise<void> {
    const eventoId = await this.#evento(slug, null);
    const { versao, respostaId, util } = objeto(corpo) ? corpo : {};
    if (typeof versao !== 'number' || !Number.isInteger(versao) || typeof respostaId !== 'string' || typeof util !== 'boolean') {
      throw new ErroAssistente('dados_invalidos', 'Envie versao, respostaId e util.');
    }
    const publicada = await this.#repositorio.versao(eventoId, versao);
    if (!publicada || !eResposta(publicada.grafo, respostaId)) throw new ErroAssistente('dados_invalidos', 'Resposta não encontrada nesta versão do assistente.');
    await this.#repositorio.avaliar(eventoId, versao, respostaId, util);
  }
}
