/** Rotas de quem organiza: cadastros, organização e equipe, acessos e feira. Cada uma só sobe com a porta ligada. */
import { registrarRotasConducao } from '../modules/conducao/adapters/http/rotas-conducao.ts';
import { ConducaoServico } from '../modules/conducao/application/conducao.ts';
import type { Roteador } from '../shared/http/roteador.ts';
import { registrarRotasAcessos } from '../modules/acessos/adapters/http/rotas-acessos.ts';
import { AcessosServico } from '../modules/acessos/application/acessos.ts';
import { registrarRotasCadastros } from '../modules/cadastros/adapters/http/rotas-cadastros.ts';
import { CadastrosServico } from '../modules/cadastros/application/cadastros.ts';
import { registrarRotasFeira } from '../modules/feira/adapters/http/rotas-feira.ts';
import { FeiraServico } from '../modules/feira/application/feira.ts';
import { registrarRotasOrganizacao } from '../modules/organizacao/adapters/http/rotas-organizacao.ts';
import { OrganizacaoServico } from '../modules/organizacao/application/organizacao.ts';
import type { Identificacao } from '../modules/programacao/adapters/http/rotas-programacao.ts';
import type { Dependencias } from './dependencias.ts';

export function registrarRotasDaOrganizacao(roteador: Roteador, dependencias: Dependencias, quem: Identificacao): void {
  const { cadastros, organizacao, acessos, feira, conducao } = dependencias;
  if (cadastros) registrarRotasCadastros(roteador, new CadastrosServico(cadastros), quem);
  if (organizacao) registrarRotasOrganizacao(roteador, new OrganizacaoServico(organizacao), quem);
  if (conducao) registrarRotasConducao(roteador, new ConducaoServico(conducao), quem);
  if (acessos) registrarRotasAcessos(roteador, new AcessosServico(acessos), quem);
  if (feira) registrarRotasFeira(roteador, new FeiraServico(feira), quem);
}
