/** Adaptador Postgres de organização, evento, equipe e convite. A RLS e as funções da 0010 e 0014 decidem a permissão. */
import type { Banco } from '../../../../shared/db/banco.ts';
import { lerCom } from '../../../../shared/db/ler.ts';
import type { RepositorioOrganizacao } from '../../application/organizacao.ts';
import { repositorioDeConvites } from './convites.ts';
import { repositorioDaEquipe } from './equipe.ts';
import { repositorioDeEventos } from './eventos.ts';
import { repositorioDoPainel } from './painel.ts';

export function repositorioOrganizacao(banco: Banco): RepositorioOrganizacao {
  const ler = lerCom(banco);
  return { ...repositorioDoPainel(ler), ...repositorioDeEventos(ler), ...repositorioDaEquipe(banco, ler), ...repositorioDeConvites(ler) };
}
