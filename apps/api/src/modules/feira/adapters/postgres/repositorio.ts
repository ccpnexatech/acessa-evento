/** Adaptador Postgres da feira, do portal e dos contratos. As funções da 0013 e 0015 guardam as regras; a RLS separa um expositor do outro. */
import type { Banco } from '../../../../shared/db/banco.ts';
import { lerCom } from '../../../../shared/db/ler.ts';
import type { RepositorioFeira } from '../../application/feira.ts';
import { repositorioDeAssinatura } from './assinatura.ts';
import { repositorioDeContratos } from './contratos.ts';
import { repositorioDeEscritas } from './escritas.ts';
import { repositorioDoEspaco } from './espaco.ts';
import { repositorioDeExpositores } from './expositores.ts';
import { repositorioDeMontagem } from './montagem.ts';
import { repositorioDeParticipacoes } from './participacoes.ts';
import { confirmaCom } from './sql.ts';

export function repositorioFeira(banco: Banco): RepositorioFeira {
  const ler = lerCom(banco);
  const confirma = confirmaCom(ler);
  return {
    ...repositorioDeParticipacoes(ler),
    ...repositorioDoEspaco(ler),
    ...repositorioDeEscritas(ler, confirma),
    ...repositorioDeMontagem(ler, confirma),
    ...repositorioDeExpositores(banco),
    ...repositorioDeContratos(banco, ler),
    ...repositorioDeAssinatura(ler, confirma),
  };
}
