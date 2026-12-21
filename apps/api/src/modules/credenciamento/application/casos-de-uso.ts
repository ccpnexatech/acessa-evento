/** Casos de uso do credenciamento: pacote offline da equipe e sincronização da fila. */
import { ErroCredenciamento, validarLote } from '../domain/credenciamento.ts';
import type { EventoEquipe, Situacao } from '../domain/credenciamento.ts';
import type { DependenciasCredenciamento, Pacote } from './portas.ts';

export type { AuditoriaCredenciamento, ChavePublicaQr, DependenciasCredenciamento, Pacote, RepositorioCredenciamento } from './portas.ts';

export class CredenciamentoServico {
  readonly #dependencias: DependenciasCredenciamento;

  constructor(dependencias: DependenciasCredenciamento) {
    this.#dependencias = dependencias;
  }

  eventos(pessoaId: string): Promise<EventoEquipe[]> {
    return this.#dependencias.repositorio.eventosDaEquipe(pessoaId);
  }

  async #eventoDaEquipe(pessoaId: string, slug: string): Promise<EventoEquipe> {
    const evento = await this.#dependencias.repositorio.evento(pessoaId, slug);
    if (!evento) throw new ErroCredenciamento('evento_inexistente', 'Evento não encontrado.');
    if (!(await this.#dependencias.repositorio.eDaEquipe(pessoaId, evento.id))) {
      throw new ErroCredenciamento('sem_papel', 'Só a equipe de credenciamento do evento pode fazer isso.');
    }
    return evento;
  }

  async pacote(pessoaId: string, slug: string): Promise<Pacote> {
    const evento = await this.#eventoDaEquipe(pessoaId, slug);
    const participantes = await this.#dependencias.repositorio.participantes(pessoaId, evento.id);
    await this.#dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'credenciamento.pacote', dados: { eventoId: evento.id, participantes: participantes.length } });
    return { evento, chaves: this.#dependencias.chaves, participantes, geradoEm: new Date(this.#dependencias.agoraMs()).toISOString() };
  }

  async sincronizar(pessoaId: string, slug: string, corpo: unknown): Promise<{ id: string; situacao: Situacao | 'ignorado' }[]> {
    const evento = await this.#eventoDaEquipe(pessoaId, slug);
    const lote = validarLote(corpo, this.#dependencias.agoraMs());
    const { novos, situacao } = await this.#dependencias.repositorio.registrar(pessoaId, evento.id, lote);
    // Check-in manual fica na auditoria com quem da equipe fez (feature 04).
    for (const checkin of lote) {
      if (checkin.metodo === 'manual' && novos.includes(checkin.id)) {
        await this.#dependencias.auditoria.registrar({ atorId: pessoaId, acao: 'checkin.manual', dados: { eventoId: evento.id, ingressoId: checkin.ingressoId, portao: checkin.portao } });
      }
    }
    return lote.map((checkin) => ({ id: checkin.id, situacao: situacao.get(checkin.id) ?? 'ignorado' }));
  }
}
