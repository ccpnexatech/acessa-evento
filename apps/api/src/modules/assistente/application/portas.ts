/** O que o assistente pede ao banco e os erros que ele devolve. */
import type { Assistente } from '../domain/grafo.ts';

export interface RepositorioAssistente {
  eventoId(slug: string, pessoaId: string | null): Promise<string | null>;
  podePublicar(pessoaId: string, eventoId: string): Promise<boolean>;
  atual(eventoId: string, pessoaId: string | null): Promise<Assistente | null>;
  versao(eventoId: string, versao: number): Promise<Assistente | null>;
  /** Grava como próxima versão e devolve o número. */
  publicar(pessoaId: string, eventoId: string, assistente: Omit<Assistente, 'versao' | 'publicadoEm'>): Promise<number>;
  avaliar(eventoId: string, versao: number, respostaId: string, util: boolean): Promise<void>;
}

export type CodigoErroAssistente = 'evento_inexistente' | 'sem_assistente' | 'sem_papel' | 'dados_invalidos';

export class ErroAssistente extends Error {
  readonly codigo: CodigoErroAssistente;

  constructor(codigo: CodigoErroAssistente, mensagem: string) {
    super(mensagem);
    this.name = 'ErroAssistente';
    this.codigo = codigo;
  }
}

