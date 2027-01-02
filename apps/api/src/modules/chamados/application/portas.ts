/** Portas dos chamados: quem vai pede ajuda no dia do evento, e a equipe responde. */
import type { SituacaoNova } from '../domain/chamados.ts';

export interface Mensagem { readonly id: string; readonly daEquipe: boolean; readonly texto: string; readonly criadaEm: string }
export interface MeuChamado {
  readonly id: string; readonly lugar: string | null; readonly situacao: 'esperando' | 'a_caminho';
  /** Primeiro nome de quem vai até a pessoa. */
  readonly quemVai: string | null;
}
export interface ChamadoDaEquipe {
  readonly id: string; readonly nome: string; readonly lugar: string | null; readonly ajudas: readonly string[];
  readonly situacao: 'esperando' | 'a_caminho'; readonly souEu: boolean; readonly quemVai: string | null; readonly desde: string;
  /** A última mensagem, enquanto ninguém respondeu. */
  readonly mensagem: string | null;
}

export interface RepositorioChamados {
  eventoId(pessoaId: string, slug: string): Promise<string | null>;
  meu(pessoaId: string, eventoId: string): Promise<MeuChamado | null>;
  lugares(pessoaId: string, eventoId: string): Promise<string[]>;
  chamar(pessoaId: string, eventoId: string, lugar: string, ajudas: readonly string[]): Promise<void>;
  escrever(pessoaId: string, eventoId: string, texto: string): Promise<void>;
  encerrar(pessoaId: string, eventoId: string): Promise<void>;
  doEvento(pessoaId: string, eventoId: string): Promise<ChamadoDaEquipe[]>;
  mensagens(pessoaId: string, chamadoId: string): Promise<Mensagem[]>;
  atender(pessoaId: string, chamadoId: string, situacao: SituacaoNova): Promise<void>;
  responder(pessoaId: string, chamadoId: string, texto: string): Promise<void>;
}
