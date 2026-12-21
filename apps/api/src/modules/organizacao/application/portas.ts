/** Portas da organização: repositório, auditoria, criptografia do e-mail e envio do convite. */
import type { Auditoria } from '../../../shared/dominio/erro.ts';
import type { Valores } from '../../cadastros/domain/campos.ts';
import type { DadosMembro, Tema } from '../domain/organizacao.ts';
import type {
  ConvitePendente, ConviteSalvo, EventoDetalhe, EventoResumo, ItemProntidao, Membro, NovoConvite, OrganizacaoResumo,
} from './modelos.ts';

export interface RepositorioOrganizacao {
  organizacoes(pessoaId: string): Promise<OrganizacaoResumo[]>;
  eventos(pessoaId: string): Promise<EventoResumo[]>;
  convitesPendentes(pessoaId: string): Promise<ConvitePendente[]>;
  criarOrganizacao(pessoaId: string, valores: Valores): Promise<string>;
  organizacao(pessoaId: string, id: string): Promise<{ id: string; nome: string } | null>;
  criarEvento(pessoaId: string, organizacaoId: string, valores: Valores): Promise<{ id: string; slug: string }>;
  /** O evento como a equipe vê; nulo se não existe ou a pessoa não o enxerga. */
  evento(pessoaId: string, slug: string): Promise<EventoDetalhe | null>;
  prontidao(pessoaId: string, eventoId: string): Promise<ItemProntidao[]>;
  numeros(pessoaId: string, eventoId: string): Promise<Readonly<Record<string, number>>>;
  alterarEvento(pessoaId: string, eventoId: string, valores: Valores, tema?: Tema): Promise<boolean>;
  equipe(pessoaId: string, eventoId: string): Promise<Membro[]>;
  definirMembro(pessoaId: string, eventoId: string, alvoId: string, dados: DadosMembro): Promise<void>;
  removerMembro(pessoaId: string, eventoId: string, alvoId: string): Promise<boolean>;
  convites(pessoaId: string, eventoId: string): Promise<ConviteSalvo[]>;
  criarConvite(pessoaId: string, convite: NovoConvite): Promise<{ id: string; expiraEm: string }>;
  revogarConvite(pessoaId: string, id: string): Promise<boolean>;
  aceitarConvite(pessoaId: string, id: string): Promise<boolean>;
}

export interface ProtecaoDeEmail {
  cifrar(texto: string, contexto: string): Uint8Array;
  decifrar(cifrado: Uint8Array, contexto: string): string;
  indice(valor: string, contexto: string): Uint8Array;
}

export interface DependenciasOrganizacao {
  readonly repositorio: RepositorioOrganizacao;
  readonly auditoria: Auditoria;
  readonly protecao: ProtecaoDeEmail;
  /** Envio de texto simples; falha de envio não desfaz o convite (ele aparece no app de quem foi convidado). */
  readonly enviarEmail: (para: string, assunto: string, texto: string) => Promise<void>;
}
