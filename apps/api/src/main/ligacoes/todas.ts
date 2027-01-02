/** Todos os módulos ligados ao mesmo banco, com uma só chave de QR para inscrição, credenciamento e acessos. */
import type { Banco } from '../../shared/db/banco.ts';
import type { Logger } from '../../shared/logger.ts';
import type { ConfigBanco } from '../config.ts';
import { repositorioChamados } from '../../modules/chamados/adapters/postgres/repositorio.ts';
import { dependenciasConta } from './conta.ts';
import { assinadorQr, dependenciasInscricao } from './inscricao.ts';
import { dependenciasAssistente, dependenciasCadastros, dependenciasFeira, dependenciasOrganizacao, dependenciasProgramacao } from './modulos.ts';
import { dependenciasAcessos, dependenciasCredenciamento } from './portao.ts';
import { dependenciasConducao, dependenciasParticipacao } from './picote.ts';

export function modulosDoBanco(banco: Banco, config: ConfigBanco, logger: Logger) {
  const conta = dependenciasConta(banco, config, logger);
  const assinador = assinadorQr(config, logger);
  const participacao = dependenciasParticipacao(banco, conta, config, logger);
  return {
    conta,
    programacao: dependenciasProgramacao(banco),
    inscricao: dependenciasInscricao(banco, conta, config, logger, assinador),
    credenciamento: dependenciasCredenciamento(banco, conta, assinador),
    assistente: dependenciasAssistente(banco),
    cadastros: dependenciasCadastros(banco, conta),
    feira: dependenciasFeira(banco, conta, config, logger),
    acessos: dependenciasAcessos(banco, conta, assinador),
    participacao,
    chamados: repositorioChamados(banco),
    conducao: dependenciasConducao(banco, participacao),
    organizacao: dependenciasOrganizacao(banco, conta, config, logger),
  };
}
