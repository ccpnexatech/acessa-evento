/** O que a raiz de composição recebe: configuração, logger e as portas de cada módulo ligado. */
import type { RepositorioChamados } from '../modules/chamados/application/portas.ts';
import type { DependenciasConducao } from '../modules/conducao/application/conducao.ts';
import type { DependenciasParticipacao } from '../modules/participacao/application/participacao.ts';
import type { Logger } from '../shared/logger.ts';
import type { Relogio, VerificadorDependencia } from '../modules/saude/application/ports.ts';
import type { DependenciasConta } from '../modules/conta/application/portas.ts';
import type { DependenciasInscricao } from '../modules/inscricao/application/casos-de-uso.ts';
import type { DependenciasCredenciamento } from '../modules/credenciamento/application/casos-de-uso.ts';
import type { RelatorErros } from '../shared/erros/relator.ts';
import type { RepositorioAssistente } from '../modules/assistente/application/casos-de-uso.ts';
import type { RepositorioProgramacao } from '../modules/programacao/application/casos-de-uso.ts';
import type { DependenciasCadastros } from '../modules/cadastros/application/cadastros.ts';
import type { DependenciasOrganizacao } from '../modules/organizacao/application/organizacao.ts';
import type { DependenciasAcessos } from '../modules/acessos/application/acessos.ts';
import type { DependenciasFeira } from '../modules/feira/application/feira.ts';
import type { Config } from './config.ts';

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
  /** Salvos, espera, desistência, opinião e avisos de quem participa (ADR 0056). */
  readonly participacao?: DependenciasParticipacao;
  /** Chamar a equipe e mandar mensagem no dia do evento (ADR 0061). */
  readonly chamados?: RepositorioChamados;
  /** Abrir, adiar, cancelar e quem vai (ADR 0056). */
  readonly conducao?: DependenciasConducao;
  /** Para testes; em produção vem de SENTRY_DSN. */
  readonly relator?: RelatorErros;
}
