/** Portas da feira: repositório, auditoria, criptografia do e-mail e envio do convite. */
import type { Auditoria } from '../../../shared/dominio/erro.ts';
import type { Valores } from '../../cadastros/domain/campos.ts';
import type { DadosMontagem, NovoContrato } from '../domain/feira.ts';
import type { EventoFeira, Linha, Participacao, Resumo } from './modelos.ts';

export interface RepositorioFeira {
  evento(pessoaId: string, slug: string): Promise<EventoFeira | null>;
  parceirosDoEvento(pessoaId: string, eventoId: string): Promise<Linha[]>;
  /** Participações em que a pessoa é responsável ou equipe. */
  minhasParticipacoes(pessoaId: string): Promise<Participacao[]>;
  /** Uma participação, se a pessoa a enxerga (membro do parceiro ou organização). */
  participacao(pessoaId: string, id: string): Promise<Participacao | null>;
  resumo(pessoaId: string, id: string): Promise<Resumo>;
  niveis(pessoaId: string, eventoId: string): Promise<{ nome: string; investimentoMinimoCentavos: number; beneficios: string[] }[]>;
  estandesDe(pessoaId: string, id: string): Promise<Linha[]>;
  perfil(pessoaId: string, id: string): Promise<Linha | null>;
  pedidos(pessoaId: string, id: string): Promise<Linha[]>;
  montagem(pessoaId: string, id: string): Promise<Linha | null>;
  equipe(pessoaId: string, id: string): Promise<Linha[]>;
  contratosDe(pessoaId: string, id: string): Promise<Linha[]>;
  reservar(pessoaId: string, estandeId: string, id: string): Promise<boolean>;
  liberar(pessoaId: string, estandeId: string): Promise<boolean>;
  salvarPerfil(pessoaId: string, participacao: Participacao, valores: Valores): Promise<void>;
  pedirServico(pessoaId: string, participacao: Participacao, servicoId: string, quantidade: number): Promise<Linha>;
  cancelarPedido(pessoaId: string, id: string, servicoId: string): Promise<boolean>;
  situacaoDoPedido(pessoaId: string, eventoId: string, pedidoId: string, situacao: string): Promise<boolean>;
  salvarMontagem(pessoaId: string, participacao: Participacao, dados: DadosMontagem): Promise<Linha>;
  analisarMontagem(pessoaId: string, id: string, aprovar: boolean, observacao: string | null): Promise<boolean>;
  convidar(pessoaId: string, participacao: Participacao, emailCifrado: Uint8Array, emailHash: Uint8Array, papel: string): Promise<{ id: string; expiraEm: string }>;
  emitirCredencial(pessoaId: string, id: string, alvoId: string): Promise<string>;
  expositores(pessoaId: string | null, slug: string): Promise<{ expositores: Linha[]; plantas: Linha[]; estandes: Linha[]; segmentos: Linha[] } | null>;
  contratos(pessoaId: string, eventoId: string): Promise<Linha[]>;
  criarContrato(pessoaId: string, eventoId: string, contrato: NovoContrato): Promise<{ id: string } | 'modelo_inexistente'>;
  alterarContrato(pessoaId: string, eventoId: string, id: string, valores: Valores): Promise<boolean>;
  enviarContrato(pessoaId: string, id: string): Promise<boolean>;
  cancelarContrato(pessoaId: string, id: string): Promise<boolean>;
  assinarContrato(pessoaId: string, id: string, referencia: string | null): Promise<boolean>;
  meusContratos(pessoaId: string): Promise<Linha[]>;
}

export interface DependenciasFeira {
  readonly repositorio: RepositorioFeira;
  readonly auditoria: Auditoria;
  readonly protecao: { cifrar(texto: string, contexto: string): Uint8Array; indice(valor: string, contexto: string): Uint8Array };
  readonly enviarEmail: (para: string, assunto: string, texto: string) => Promise<void>;
}
