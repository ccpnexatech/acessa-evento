/** Ligações curtas dos módulos da organização, do assistente, da programação e da saúde. */
import type { Logger } from '../../shared/logger.ts';
import type { Banco } from '../../shared/db/banco.ts';
import { verificadorBanco } from '../../shared/db/verificador-banco.ts';
import type { VerificadorDependencia } from '../../modules/saude/application/ports.ts';
import type { DependenciasConta } from '../../modules/conta/application/portas.ts';
import type { RepositorioAssistente } from '../../modules/assistente/application/casos-de-uso.ts';
import { repositorioAssistente } from '../../modules/assistente/adapters/postgres/repositorio.ts';
import type { RepositorioProgramacao } from '../../modules/programacao/application/casos-de-uso.ts';
import { repositorioProgramacao } from '../../modules/programacao/adapters/postgres/repositorio.ts';
import type { DependenciasCadastros } from '../../modules/cadastros/application/cadastros.ts';
import { repositorioCadastros } from '../../modules/cadastros/adapters/postgres/repositorio.ts';
import type { DependenciasOrganizacao } from '../../modules/organizacao/application/organizacao.ts';
import { repositorioOrganizacao } from '../../modules/organizacao/adapters/postgres/repositorio.ts';
import type { DependenciasFeira } from '../../modules/feira/application/feira.ts';
import { repositorioFeira } from '../../modules/feira/adapters/postgres/repositorio.ts';
import type { ConfigBanco } from '../config.ts';
import { enviadorDeTexto } from './conta.ts';

export const dependenciasCadastros = (banco: Banco, conta: DependenciasConta): DependenciasCadastros =>
  ({ repositorio: repositorioCadastros(banco), auditoria: conta.auditoria });

export const dependenciasOrganizacao = (banco: Banco, conta: DependenciasConta, config: ConfigBanco, logger: Logger): DependenciasOrganizacao =>
  ({ repositorio: repositorioOrganizacao(banco), auditoria: conta.auditoria, protecao: conta.protecao, enviarEmail: enviadorDeTexto(config, logger) });

export const dependenciasFeira = (banco: Banco, conta: DependenciasConta, config: ConfigBanco, logger: Logger): DependenciasFeira =>
  ({ repositorio: repositorioFeira(banco), auditoria: conta.auditoria, protecao: conta.protecao, enviarEmail: enviadorDeTexto(config, logger) });

export const dependenciasAssistente = (banco: Banco): RepositorioAssistente => repositorioAssistente(banco);

export const dependenciasProgramacao = (banco: Banco): RepositorioProgramacao => repositorioProgramacao(banco);

export const verificadoresPadrao = (banco: Banco | undefined): VerificadorDependencia[] => (banco ? [verificadorBanco(banco)] : []);
