/**
 * Raiz de composição: o único lugar que conhece todas as implementações
 * concretas e as liga às portas. Trocar uma peça = mudar só aqui.
 */
import type { Server } from 'node:http';
import { Roteador } from '../shared/http/roteador.ts';
import { criarServidor } from '../shared/http/servidor.ts';
import { criarLimitador } from '../shared/http/limitador.ts';
import type { Logger } from '../shared/logger.ts';
import type { Banco } from '../shared/db/banco.ts';
import { CifradorAesGcm } from '../shared/cripto/aes-gcm.ts';
import { verificadorBanco } from '../shared/db/verificador-banco.ts';
import { ConsultarSaude } from '../modules/saude/application/consultar-saude.ts';
import type { Relogio, VerificadorDependencia } from '../modules/saude/application/ports.ts';
import { registrarRotasSaude } from '../modules/saude/adapters/http/rotas-saude.ts';
import type { DependenciasConta } from '../modules/conta/application/portas.ts';
import { registrarRotasConta } from '../modules/conta/adapters/http/rotas-conta.ts';
import { auditoriaPostgres, repositorioCodigos, repositorioPessoas, repositorioSessoes } from '../modules/conta/adapters/postgres/repositorios.ts';
import { enviadorDesenvolvimento, enviadorResend, enviarPelaResend } from '../modules/conta/adapters/email.ts';
import { aleatorioSeguro } from '../modules/conta/adapters/aleatorio.ts';
import { Autenticar, CONTEXTO } from '../modules/conta/application/acesso.ts';
import { InscricaoServico } from '../modules/inscricao/application/casos-de-uso.ts';
import type { DependenciasInscricao } from '../modules/inscricao/application/casos-de-uso.ts';
import { repositorioInscricao } from '../modules/inscricao/adapters/postgres/repositorio.ts';
import { registrarRotasInscricao } from '../modules/inscricao/adapters/http/rotas-inscricao.ts';
import { pagamentoSimulado } from '../modules/inscricao/adapters/pagamento-simulado.ts';
import { notificadorPorEmail } from '../modules/inscricao/adapters/recibo.ts';
import { CredenciamentoServico } from '../modules/credenciamento/application/casos-de-uso.ts';
import type { DependenciasCredenciamento } from '../modules/credenciamento/application/casos-de-uso.ts';
import { repositorioCredenciamento } from '../modules/credenciamento/adapters/postgres/repositorio.ts';
import { registrarRotasCredenciamento } from '../modules/credenciamento/adapters/http/rotas-credenciamento.ts';
import { assinadorEd25519, novaChavePrivada } from '../shared/qr/ed25519.ts';
import type { Assinador } from '../shared/qr/token.ts';
import { relatorNulo, relatorSentry } from '../shared/erros/relator.ts';
import type { RelatorErros } from '../shared/erros/relator.ts';
import { AssistenteServico } from '../modules/assistente/application/casos-de-uso.ts';
import type { RepositorioAssistente } from '../modules/assistente/application/casos-de-uso.ts';
import { repositorioAssistente } from '../modules/assistente/adapters/postgres/repositorio.ts';
import { registrarRotasAssistente } from '../modules/assistente/adapters/http/rotas-assistente.ts';
import { ProgramacaoServico } from '../modules/programacao/application/casos-de-uso.ts';
import type { RepositorioProgramacao } from '../modules/programacao/application/casos-de-uso.ts';
import { repositorioProgramacao } from '../modules/programacao/adapters/postgres/repositorio.ts';
import { registrarRotasProgramacao } from '../modules/programacao/adapters/http/rotas-programacao.ts';
import type { Identificacao } from '../modules/programacao/adapters/http/rotas-programacao.ts';
import { CadastrosServico } from '../modules/cadastros/application/cadastros.ts';
import type { DependenciasCadastros } from '../modules/cadastros/application/cadastros.ts';
import { repositorioCadastros } from '../modules/cadastros/adapters/postgres/repositorio.ts';
import { registrarRotasCadastros } from '../modules/cadastros/adapters/http/rotas-cadastros.ts';
import { OrganizacaoServico } from '../modules/organizacao/application/organizacao.ts';
import type { DependenciasOrganizacao } from '../modules/organizacao/application/organizacao.ts';
import { repositorioOrganizacao } from '../modules/organizacao/adapters/postgres/repositorio.ts';
import { registrarRotasOrganizacao } from '../modules/organizacao/adapters/http/rotas-organizacao.ts';
import { AcessosServico } from '../modules/acessos/application/acessos.ts';
import type { DependenciasAcessos } from '../modules/acessos/application/acessos.ts';
import { repositorioAcessos } from '../modules/acessos/adapters/postgres/repositorio.ts';
import { registrarRotasAcessos } from '../modules/acessos/adapters/http/rotas-acessos.ts';
import { FeiraServico } from '../modules/feira/application/feira.ts';
import type { DependenciasFeira } from '../modules/feira/application/feira.ts';
import { repositorioFeira } from '../modules/feira/adapters/postgres/repositorio.ts';
import { registrarRotasFeira } from '../modules/feira/adapters/http/rotas-feira.ts';
import { ErroHttp } from '../shared/http/tipos.ts';
import type { Requisicao } from '../shared/http/tipos.ts';
import { ErroConta } from '../modules/conta/domain/regras.ts';
import type { Config, ConfigBanco } from './config.ts';

export interface Dependencias {
  readonly config: Config;
  readonly logger: Logger;
  readonly relogio: Relogio;
  readonly versao: string;
  readonly verificadores?: readonly VerificadorDependencia[];
  /** Módulo conta; ausente quando a API sobe sem banco. */
  readonly conta?: DependenciasConta;
  /** Programação; exige o módulo conta para identificar a pessoa. */
  readonly programacao?: RepositorioProgramacao;
  /** Inscrição e pagamento; também exige o módulo conta. */
  readonly inscricao?: DependenciasInscricao;
  /** Credenciamento da equipe; também exige o módulo conta. */
  readonly credenciamento?: DependenciasCredenciamento;
  /** Assistente guiado; também exige o módulo conta (para publicar). */
  readonly assistente?: RepositorioAssistente;
  /** Cadastros simples da área do organizador (ADR 0029). */
  readonly cadastros?: DependenciasCadastros;
  /** Organização, evento, equipe e convites (ADR 0025). */
  readonly organizacao?: DependenciasOrganizacao;
  /** Regras de zona, credenciais, leitor por ponto e "Chegou o dia" (ADR 0026). */
  readonly acessos?: DependenciasAcessos;
  /** Feira, portal do expositor e contratos (ADR 0028). */
  readonly feira?: DependenciasFeira;
  /** Para testes; em produção vem de SENTRY_DSN. */
  readonly relator?: RelatorErros;
}

/** Identifica a pessoa pelo token Bearer, usando o caso de uso do módulo conta. */
export function identificacao(conta: DependenciasConta): Identificacao {
  const autenticar = new Autenticar(conta);
  const token = (req: Requisicao): string | undefined => {
    const [tipo, valor] = (req.cabecalhos['authorization'] ?? '').split(' ');
    return tipo?.toLowerCase() === 'bearer' ? valor : undefined;
  };
  const exigir = async (req: Requisicao) => {
    try {
      return { pessoaId: (await autenticar.executar(token(req))).pessoaId };
    } catch (erro) {
      if (erro instanceof ErroConta) throw new ErroHttp(401, erro.codigo, erro.message);
      throw erro;
    }
  };
  return {
    exigir,
    opcional: async (req) => (req.cabecalhos['authorization'] ? exigir(req) : null),
  };
}

export function criarApp(d: Dependencias): Server {
  const roteador = new Roteador();

  registrarRotasSaude(
    roteador,
    new ConsultarSaude(d.verificadores ?? [], d.relogio, { versao: d.versao, iniciadoEmMs: d.relogio.agoraMs(), limiteMs: 2_000 }),
  );
  if (d.conta) registrarRotasConta(roteador, d.conta);
  if (d.conta && d.programacao) {
    registrarRotasProgramacao(roteador, new ProgramacaoServico(d.programacao), identificacao(d.conta));
  }
  if (d.conta && d.inscricao) {
    registrarRotasInscricao(roteador, new InscricaoServico(d.inscricao), identificacao(d.conta));
  }
  if (d.conta && d.credenciamento) {
    registrarRotasCredenciamento(roteador, new CredenciamentoServico(d.credenciamento), identificacao(d.conta));
  }
  if (d.conta && d.assistente) {
    registrarRotasAssistente(roteador, new AssistenteServico(d.assistente), identificacao(d.conta));
  }

  if (d.conta && d.cadastros) {
    registrarRotasCadastros(roteador, new CadastrosServico(d.cadastros), identificacao(d.conta));
  }

  if (d.conta && d.organizacao) {
    registrarRotasOrganizacao(roteador, new OrganizacaoServico(d.organizacao), identificacao(d.conta));
  }

  if (d.conta && d.acessos) {
    registrarRotasAcessos(roteador, new AcessosServico(d.acessos), identificacao(d.conta));
  }

  if (d.conta && d.feira) {
    registrarRotasFeira(roteador, new FeiraServico(d.feira), identificacao(d.conta));
  }

  const relator = d.relator ?? (d.config.sentryDsn
    ? relatorSentry({
        dsn: d.config.sentryDsn,
        ambiente: d.config.ambiente,
        versao: d.versao,
        plataforma: 'node',
        aoFalhar: (motivo) => d.logger.log('warn', 'sentry_falhou', { motivo }),
      })
    : relatorNulo);
  return criarServidor({
    roteador,
    logger: d.logger,
    corsOrigens: d.config.corsOrigens,
    producao: d.config.ambiente === 'producao',
    relator,
    ...(d.config.limite
      ? { limitador: criarLimitador(d.config.limite), confiarProxy: d.config.limite.confiarProxy }
      : {}),
  });
}

/** Liga as portas do módulo conta às implementações reais (Postgres, e-mail, node:crypto). */
export function dependenciasConta(banco: Banco, config: ConfigBanco, logger: Logger): DependenciasConta {
  return {
    codigos: repositorioCodigos(banco),
    pessoas: repositorioPessoas(banco),
    sessoes: repositorioSessoes(banco),
    auditoria: auditoriaPostgres(banco),
    email: config.email.provedor === 'resend'
      ? enviadorResend({ chave: config.email.chave, remetente: config.email.remetente })
      : enviadorDesenvolvimento(logger),
    protecao: new CifradorAesGcm(config.chaves),
    aleatorio: aleatorioSeguro,
    relogio: { agora: () => new Date() },
  };
}

/** Inscrição com o pagamento simulado do MVP (ADR 0007) e recibo pelo mesmo canal de e-mail da conta. */
export function dependenciasInscricao(banco: Banco, conta: DependenciasConta, config: ConfigBanco, logger: Logger, assinador: Assinador): DependenciasInscricao {
  const email = config.email;
  return {
    assinador,
    repositorio: repositorioInscricao(banco),
    pagamento: pagamentoSimulado(),
    auditoria: conta.auditoria,
    notificador: notificadorPorEmail({
      async emailDe(pessoaId) {
        const p = await conta.pessoas.obter(pessoaId);
        return p ? conta.protecao.decifrar(p.emailCifrado, CONTEXTO.email) : null;
      },
      enviar: email.provedor === 'resend'
        ? (para, assunto, texto) => enviarPelaResend({ chave: email.chave, remetente: email.remetente }, para, assunto, texto)
        : async (_para, assunto) => logger.log('info', 'email_dev', { assunto }),
    }),
  };
}

/**
 * Assinador do QR. Sem chave configurada (só fora de produção, ver config.ts),
 * gera uma temporária: os QRs emitidos deixam de valer quando a API reinicia.
 */
export function assinadorQr(config: ConfigBanco, logger: Logger): Assinador {
  if (config.qr) return assinadorEd25519(config.qr.kid, config.qr.privada);
  logger.log('warn', 'qr_chave_temporaria', { motivo: 'QR_CHAVE_PRIVADA ausente; QRs valem até a API reiniciar' });
  return assinadorEd25519('temporaria', novaChavePrivada());
}

export function dependenciasCredenciamento(banco: Banco, conta: DependenciasConta, assinador: Assinador): DependenciasCredenciamento {
  return {
    repositorio: repositorioCredenciamento(banco),
    auditoria: conta.auditoria,
    chaves: [{ kid: assinador.kid, publica: assinador.chavePublica }],
    agoraMs: () => Date.now(),
  };
}

export const dependenciasCadastros = (banco: Banco, conta: DependenciasConta): DependenciasCadastros =>
  ({ repositorio: repositorioCadastros(banco), auditoria: conta.auditoria });

/** Envio de texto simples pelo mesmo canal do código de acesso; em desenvolvimento só registra o assunto. */
export function enviadorDeTexto(config: ConfigBanco, logger: Logger): (para: string, assunto: string, texto: string) => Promise<void> {
  const email = config.email;
  return email.provedor === 'resend'
    ? (para, assunto, texto) => enviarPelaResend({ chave: email.chave, remetente: email.remetente }, para, assunto, texto)
    : async (_para, assunto) => logger.log('info', 'email_dev', { assunto });
}

export const dependenciasOrganizacao = (banco: Banco, conta: DependenciasConta, config: ConfigBanco, logger: Logger): DependenciasOrganizacao =>
  ({ repositorio: repositorioOrganizacao(banco), auditoria: conta.auditoria, protecao: conta.protecao, enviarEmail: enviadorDeTexto(config, logger) });

export const dependenciasAcessos = (banco: Banco, conta: DependenciasConta, assinador: Assinador): DependenciasAcessos =>
  ({ repositorio: repositorioAcessos(banco), auditoria: conta.auditoria, assinador, protecao: conta.protecao, agoraMs: () => Date.now() });

export const dependenciasFeira = (banco: Banco, conta: DependenciasConta, config: ConfigBanco, logger: Logger): DependenciasFeira =>
  ({ repositorio: repositorioFeira(banco), auditoria: conta.auditoria, protecao: conta.protecao, enviarEmail: enviadorDeTexto(config, logger) });

export const dependenciasAssistente = (banco: Banco): RepositorioAssistente => repositorioAssistente(banco);

export const dependenciasProgramacao = (banco: Banco): RepositorioProgramacao => repositorioProgramacao(banco);

export const verificadoresPadrao = (banco: Banco | undefined): VerificadorDependencia[] => (banco ? [verificadorBanco(banco)] : []);
