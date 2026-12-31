/** Ligações da participação e da condução: as duas escrevem e-mail para endereços que o banco entrega cifrados. */
import type { Banco } from '../../shared/db/banco.ts';
import type { Logger } from '../../shared/logger.ts';
import type { DependenciasConta } from '../../modules/conta/application/portas.ts';
import { CONTEXTO } from '../../modules/conta/application/contexto.ts';
import { repositorioConducao } from '../../modules/conducao/adapters/postgres/repositorio.ts';
import type { DependenciasConducao } from '../../modules/conducao/application/conducao.ts';
import { repositorioParticipacao } from '../../modules/participacao/adapters/postgres/repositorio.ts';
import { avisarChamados } from '../../modules/participacao/application/espera.ts';
import type { DependenciasParticipacao } from '../../modules/participacao/application/participacao.ts';
import type { ConfigBanco } from '../config.ts';
import { enviadorDeTexto } from './conta.ts';

export function dependenciasParticipacao(banco: Banco, conta: DependenciasConta, config: ConfigBanco, logger: Logger): DependenciasParticipacao {
  return {
    repositorio: repositorioParticipacao(banco),
    auditoria: conta.auditoria,
    decifrarEmail: (cifrado) => conta.protecao.decifrar(cifrado, CONTEXTO.email),
    enviarEmail: enviadorDeTexto(config, logger),
  };
}

export const dependenciasConducao = (banco: Banco, participacao: DependenciasParticipacao): DependenciasConducao => ({
  repositorio: repositorioConducao(banco),
  auditoria: participacao.auditoria,
  decifrarEmail: participacao.decifrarEmail,
  enviarEmail: participacao.enviarEmail,
  avisarChamados: () => avisarChamados(participacao),
});
