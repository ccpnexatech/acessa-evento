/** Portas do controle de acesso: repositório, auditoria, assinatura do QR, criptografia e relógio. */
import type { Auditoria } from '../../../shared/dominio/erro.ts';
import type { Assinador } from '../../../shared/qr/token.ts';
import type { Categoria } from '../../cadastros/domain/catalogo.ts';
import type { Excecao, Leitura, Regra, SituacaoLeitura } from '../domain/acessos.ts';
import type {
  AvisoRecebido, CredencialLista, EventoAcessos, MeiaLeitor, MinhaCredencial, PontoHoje, PontoLeitor, ZonaLeitor,
} from './modelos.ts';

export interface RepositorioAcessos {
  evento(pessoaId: string, slug: string): Promise<EventoAcessos | null>;
  regras(pessoaId: string, eventoId: string): Promise<Regra[]>;
  /** Troca as regras da zona; falso se a zona não é deste evento. */
  definirRegras(pessoaId: string, eventoId: string, zonaId: string, regras: readonly Omit<Regra, 'zonaId'>[]): Promise<boolean>;
  credenciais(pessoaId: string, eventoId: string): Promise<CredencialLista[]>;
  garantirPessoa(pessoaId: string, emailCifrado: Uint8Array, emailHash: Uint8Array): Promise<string>;
  emitir(pessoaId: string, eventoId: string, alvoId: string, categoria: Categoria): Promise<string>;
  revogar(pessoaId: string, eventoId: string, credencialId: string, motivo: string): Promise<boolean>;
  excecoes(pessoaId: string, eventoId: string): Promise<(Excecao & { readonly motivo: string })[]>;
  definirExcecao(pessoaId: string, eventoId: string, credencialId: string, zonaId: string, efeito: string, motivo: string): Promise<void>;
  removerExcecao(pessoaId: string, eventoId: string, credencialId: string, zonaId: string): Promise<boolean>;
  zonas(pessoaId: string, eventoId: string): Promise<ZonaLeitor[]>;
  pontos(pessoaId: string, eventoId: string): Promise<PontoLeitor[]>;
  meias(pessoaId: string, eventoId: string): Promise<MeiaLeitor[]>;
  conferirMeia(pessoaId: string, eventoId: string, id: string, resultado: string): Promise<boolean>;
  /** Grava o que ainda não existe e devolve a situação de cada leitura (ausente = ignorada). */
  registrar(pessoaId: string, eventoId: string, leituras: readonly Leitura[]): Promise<{ novas: string[]; situacao: Map<string, SituacaoLeitura> }>;
  marcarSincronizado(pessoaId: string, pontoId: string): Promise<void>;
  hoje(pessoaId: string, eventoId: string): Promise<PontoHoje[]>;
  numeros(pessoaId: string, eventoId: string): Promise<Readonly<Record<string, number>>>;
  minhas(pessoaId: string): Promise<MinhaCredencial[]>;
  /** Avisos já publicados que a pessoa pode ler neste evento; nulo se ela não enxerga o evento. */
  avisos(pessoaId: string, slug: string): Promise<AvisoRecebido[] | null>;
}

export interface DependenciasAcessos {
  readonly repositorio: RepositorioAcessos;
  readonly auditoria: Auditoria;
  readonly assinador: Assinador;
  readonly protecao: { cifrar(texto: string, contexto: string): Uint8Array; indice(valor: string, contexto: string): Uint8Array };
  readonly agoraMs: () => number;
}
