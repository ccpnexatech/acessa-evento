/**
 * Casos de uso da inscrição: descobrir eventos, inscrever-se e pagar.
 *
 * A cobrança é idempotente pela chave que o app manda (Idempotency-Key):
 * repetir a mesma chave nunca cria outro pedido nem outra cobrança. Se a
 * rede cai no meio, o pedido fica pendente e a próxima tentativa com a
 * mesma chave consulta o provedor com essa chave e conclui (feature 02,
 * "Não cobrar duas vezes").
 */
import { ErroInscricao, filtrosEventos, validarChave, validarInscricao, validarSlug } from '../domain/inscricao.ts';
import type { DetalheEvento, Ingresso, IngressoSalvo, Pedido, ResumoEvento } from '../domain/inscricao.ts';
import { emitirToken, validadeDoEvento } from '../../../shared/qr/token.ts';
import { cobrarEConcluir } from './cobrar.ts';
import { RECUSADO, tipoEscolhido } from './compra.ts';
import type { DependenciasInscricao } from './portas.ts';
import { reservarVaga } from './reservar.ts';

export type * from './portas.ts';

export interface ResultadoInscricao {
  readonly pedido: Pedido;
  readonly ingresso: Ingresso;
  /** false quando a chave já tinha sido usada e devolvemos o mesmo resultado. */
  readonly novo: boolean;
}

export class InscricaoServico {
  readonly #dependencias: DependenciasInscricao;

  constructor(dependencias: DependenciasInscricao) {
    this.#dependencias = dependencias;
  }

  eventos(consulta: { recurso: string | null; tipo?: string | null; busca?: string | null }): Promise<ResumoEvento[]> {
    return this.#dependencias.repositorio.eventos(filtrosEventos({ recurso: consulta.recurso, tipo: consulta.tipo ?? null, busca: consulta.busca ?? null }));
  }

  async evento(slug: string, pessoaId: string | null): Promise<DetalheEvento> {
    const evento = await this.#dependencias.repositorio.evento(validarSlug(slug), pessoaId);
    if (!evento) throw new ErroInscricao('evento_inexistente', 'Evento não encontrado.');
    return evento;
  }

  async ingressos(pessoaId: string): Promise<Ingresso[]> {
    return (await this.#dependencias.repositorio.ingressos(pessoaId)).map((ingresso) => this.#comQr(ingresso));
  }

  #comQr({ eventoId, ...ingresso }: IngressoSalvo): Ingresso {
    const conteudo = { i: ingresso.id, e: eventoId, x: validadeDoEvento(ingresso.evento.fim) };
    return { ...ingresso, qr: emitirToken(conteudo, this.#dependencias.assinador) };
  }

  async inscrever(pessoaId: string, slug: string, chaveBruta: string | undefined, corpo: unknown): Promise<ResultadoInscricao> {
    const chave = validarChave(chaveBruta);
    const dados = validarInscricao(corpo);
    const repositorio = this.#dependencias.repositorio;
    const anterior = await repositorio.pedidoPorChave(pessoaId, chave);
    if (anterior?.status === 'recusado') throw new ErroInscricao('pagamento_recusado', RECUSADO);
    if (anterior?.status === 'aprovado') {
      const ingresso = await repositorio.ingressoDoPedido(pessoaId, anterior.id);
      if (ingresso) return { pedido: anterior, ingresso: this.#comQr(ingresso), novo: false };
    }
    const evento = await this.evento(slug, pessoaId);
    const compra = { pessoaId, chave, dados, evento, ...tipoEscolhido(evento, dados) };
    const pedido = anterior ?? (await reservarVaga(repositorio, compra));
    const ingresso = await cobrarEConcluir(this.#dependencias, compra, pedido);
    return { pedido: { ...pedido, status: 'aprovado' }, ingresso: this.#comQr(ingresso), novo: true };
  }
}
