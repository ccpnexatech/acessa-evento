/** Adaptador Postgres do controle de acesso. As funções e políticas da 0011, 0012 e 0014 decidem a permissão. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { RepositorioAcessos } from '../../application/acessos.ts';
import { repositorioDeCredenciais } from './credenciais.ts';
import { lerCom } from '../../../../shared/db/ler.ts';
import { repositorioDoLeitor } from './leitor.ts';
import { repositorioDeLeituras } from './leituras.ts';
import { repositorioDoParticipante } from './participante.ts';
import { repositorioDeRegras } from './regras.ts';

export function repositorioAcessos(banco: Banco): RepositorioAcessos {
  const ler = lerCom(banco);
  return {
    ...repositorioDeRegras(banco, ler),
    ...repositorioDeCredenciais(ler),
    ...repositorioDoLeitor(ler),
    ...repositorioDeLeituras(banco),
    ...repositorioDoParticipante(banco, ler),
  };
}
