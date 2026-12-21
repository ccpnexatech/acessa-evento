/** Casos de uso de organização, evento, equipe e convite (feature 07). */
import { classeDeFachada } from '../../../shared/dominio/ligado.ts';
import { aceitarConvite, convidarParaEvento, convidarParaOrganizacao, revogarConvite } from './convites.ts';
import { definirMembro, equipeDoEvento, removerMembro } from './equipe.ts';
import { alterarEvento, criarEvento, painelDoEvento } from './evento.ts';
import { convitesPendentes, criarOrganizacao, inicio } from './inicio.ts';
import type { DependenciasOrganizacao } from './portas.ts';

export type * from './modelos.ts';
export type * from './portas.ts';

const CASOS = {
  inicio, criarOrganizacao, convites: convitesPendentes, criarEvento, evento: painelDoEvento, alterarEvento,
  equipe: equipeDoEvento, definirMembro, removerMembro, convidarParaEvento, convidarParaOrganizacao, revogarConvite,
  aceitarConvite,
};

/** Fachada única que as rotas usam; cada caso de uso mora no arquivo do seu assunto. */
export class OrganizacaoServico extends classeDeFachada<DependenciasOrganizacao, typeof CASOS>(CASOS) {}
