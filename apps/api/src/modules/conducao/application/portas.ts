/** Portas da condução: abrir, mudar, cancelar e acompanhar quem vai. */
import type { Valores } from '../../cadastros/domain/campos.ts';
import type { Auditoria } from '../../../shared/dominio/erro.ts';

export interface PessoaDoEvento {
  readonly id: string; readonly nome: string; readonly tipo: string; readonly valorCentavos: number;
  readonly compradoEm: string; readonly entrou: boolean; readonly devolvido: boolean;
}
export interface NumerosDaSemana {
  readonly dias: readonly { readonly dia: string; readonly novos: number }[];
  /** Sem número quando menos de cinco pessoas pediram o recurso. */
  readonly recursos: readonly { readonly recurso: string; readonly quantidade: number | null }[];
  readonly opinioes: readonly { readonly nota: number; readonly texto: string | null }[];
}
export type Abertura = 'aberto' | 'em_conferencia';

export interface RepositorioConducao {
  evento(pessoaId: string, slug: string): Promise<{ id: string; nome: string; inicio: string; local: string } | null>;
  abrir(pessoaId: string, eventoId: string): Promise<Abertura>;
  adiar(pessoaId: string, eventoId: string, valores: Valores): Promise<void>;
  cancelar(pessoaId: string, eventoId: string, motivo: string): Promise<void>;
  pessoas(pessoaId: string, eventoId: string, procura: string | null): Promise<PessoaDoEvento[]>;
  devolver(pessoaId: string, ingressoId: string): Promise<number>;
  /** E-mails cifrados de quem vai; com `ingressoId`, só o de um ingresso. */
  emails(pessoaId: string, eventoId: string, ingressoId: string | null): Promise<Uint8Array[]>;
  semana(pessoaId: string, eventoId: string): Promise<NumerosDaSemana>;
}

export interface DependenciasConducao {
  readonly repositorio: RepositorioConducao;
  readonly auditoria: Auditoria;
  readonly decifrarEmail: (cifrado: Uint8Array) => string;
  readonly enviarEmail: (para: string, assunto: string, texto: string) => Promise<void>;
  /** Vaga devolvida pode chamar alguém da lista de espera. */
  readonly avisarChamados: () => Promise<unknown>;
}
