/** A sessão de quem chama, lida do cabeçalho Authorization: Bearer. */
import type { Requisicao } from '../../../../shared/http/tipos.ts';
import { Autenticar } from '../../application/acesso.ts';
import type { Sessao } from '../../application/acesso.ts';
import type { DependenciasConta } from '../../application/portas.ts';

export type SessaoDe = (requisicao: Requisicao) => Promise<Sessao>;

export function sessaoDaRequisicao(dependencias: DependenciasConta): SessaoDe {
  const autenticar = new Autenticar(dependencias);
  return (requisicao) => {
    const [tipo, token] = (requisicao.cabecalhos['authorization'] ?? '').split(' ');
    return autenticar.executar(tipo?.toLowerCase() === 'bearer' ? token : undefined, requisicao.ip);
  };
}
