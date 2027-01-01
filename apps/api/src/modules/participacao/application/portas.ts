/** Portas da participação: o que a pessoa guarda, espera, desiste e conta sobre um evento. */
import type { Valores } from '../../cadastros/domain/campos.ts';
import type { Auditoria } from '../../../shared/dominio/erro.ts';

export interface Relacao {
  readonly salvo: boolean;
  /** Lugar na lista de espera; zero quando a vaga já é da pessoa até `chamadaAte`. */
  readonly espera: { readonly posicao: number; readonly chamadaAte: string | null; readonly tipoIngressoId: string | null } | null;
  readonly foi: boolean;
  readonly opiniao: { readonly nota: number; readonly texto: string | null } | null;
  readonly ingresso: { readonly id: string; readonly desistirAte: string | null; readonly valorCentavos: number; readonly certificado: boolean } | null;
}
export interface AvisoMeu {
  readonly id: string; readonly titulo: string; readonly corpo: string; readonly urgente: boolean;
  readonly publicadoEm: string; readonly lido: boolean; readonly evento: { readonly slug: string; readonly nome: string; readonly arte?: string | null; readonly tipo?: string };
}
export interface Certificado {
  readonly nome: string; readonly evento: string; readonly inicio: string; readonly fim: string;
  readonly horas: number; readonly organizacao: string;
}
export interface ChamadaDaEspera { readonly emailCifrado: Uint8Array; readonly evento: string; readonly chamadaAte: string }

export interface RepositorioParticipacao {
  eventoId(pessoaId: string, slug: string): Promise<string | null>;
  salvos(pessoaId: string): Promise<string[]>;
  salvar(pessoaId: string, eventoId: string): Promise<void>;
  esquecer(pessoaId: string, eventoId: string): Promise<void>;
  relacao(pessoaId: string, eventoId: string): Promise<Relacao>;
  entrarNaEspera(pessoaId: string, eventoId: string): Promise<void>;
  sairDaEspera(pessoaId: string, eventoId: string): Promise<void>;
  /** Devolve quanto a pessoa tem a receber de volta, em centavos. */
  desistir(pessoaId: string, ingressoId: string): Promise<number>;
  denunciar(pessoaId: string, eventoId: string, valores: Valores): Promise<void>;
  opinar(pessoaId: string, eventoId: string, valores: Valores): Promise<void>;
  avisos(pessoaId: string): Promise<AvisoMeu[]>;
  marcarLidos(pessoaId: string, ids: readonly string[]): Promise<void>;
  certificado(id: string): Promise<Certificado | null>;
  chamadasAAvisar(): Promise<ChamadaDaEspera[]>;
}

export interface DependenciasParticipacao {
  readonly repositorio: RepositorioParticipacao;
  readonly auditoria: Auditoria;
  readonly decifrarEmail: (cifrado: Uint8Array) => string;
  readonly enviarEmail: (para: string, assunto: string, texto: string) => Promise<void>;
}
