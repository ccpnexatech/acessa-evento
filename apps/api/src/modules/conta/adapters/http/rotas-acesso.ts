/** Rotas do acesso sem senha: pedir o código, entrar e sair. */
import type { Roteador } from '../../../../shared/http/roteador.ts';
import { Entrar, PedirCodigo } from '../../application/acesso.ts';
import { Sair } from '../../application/conta.ts';
import type { DependenciasConta } from '../../application/portas.ts';
import type { SessaoDe } from './sessao.ts';
import { campos, traduzir } from './traducao.ts';

export function registrarRotasAcesso(roteador: Roteador, dependencias: DependenciasConta, sessaoDe: SessaoDe): void {
  const pedir = new PedirCodigo(dependencias);
  const entrar = new Entrar(dependencias);
  const sair = new Sair(dependencias);

  roteador
    .registrar('POST', '/acesso/codigo', traduzir(async (requisicao) => {
      const { expiraEm } = await pedir.executar({ email: campos(requisicao.corpo)['email'] });
      return { status: 202, corpo: { expiraEm: expiraEm.toISOString() } };
    }))
    .registrar('POST', '/acesso/entrar', traduzir(async (requisicao) => {
      const corpo = campos(requisicao.corpo);
      const entrada = await entrar.executar({ email: corpo['email'], codigo: corpo['codigo'] }, requisicao.ip);
      return { status: 200, corpo: { token: entrada.token, expiraEm: entrada.expiraEm.toISOString(), primeiroAcesso: entrada.primeiroAcesso } };
    }))
    .registrar('POST', '/acesso/sair', traduzir(async (requisicao) => {
      await sair.executar(await sessaoDe(requisicao));
      return { status: 204 };
    }));
}
