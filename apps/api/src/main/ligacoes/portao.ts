/** O credenciamento e os acessos: os dois leem o QR assinado pela mesma chave. */
import type { Banco } from '../../shared/db/banco.ts';
import type { DependenciasConta } from '../../modules/conta/application/portas.ts';
import type { DependenciasCredenciamento } from '../../modules/credenciamento/application/casos-de-uso.ts';
import { repositorioCredenciamento } from '../../modules/credenciamento/adapters/postgres/repositorio.ts';
import type { Assinador } from '../../shared/qr/token.ts';
import type { DependenciasAcessos } from '../../modules/acessos/application/acessos.ts';
import { repositorioAcessos } from '../../modules/acessos/adapters/postgres/repositorio.ts';

export function dependenciasCredenciamento(banco: Banco, conta: DependenciasConta, assinador: Assinador): DependenciasCredenciamento {
  return {
    repositorio: repositorioCredenciamento(banco),
    auditoria: conta.auditoria,
    chaves: [{ kid: assinador.kid, publica: assinador.chavePublica }],
    agoraMs: () => Date.now(),
  };
}

export const dependenciasAcessos = (banco: Banco, conta: DependenciasConta, assinador: Assinador): DependenciasAcessos =>
  ({ repositorio: repositorioAcessos(banco), auditoria: conta.auditoria, assinador, protecao: conta.protecao, agoraMs: () => Date.now() });
