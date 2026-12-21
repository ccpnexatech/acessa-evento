/** Casos de uso de organização, evento, equipe e convite (feature 07). */
import { ligar } from '../../../shared/dominio/ligado.ts';
import type { Ligado } from '../../../shared/dominio/ligado.ts';
import { aceitarConvite, convidarParaEvento, convidarParaOrganizacao, revogarConvite } from './convites.ts';
import { definirMembro, equipeDoEvento, removerMembro } from './equipe.ts';
import { alterarEvento, criarEvento, painelDoEvento } from './evento.ts';
import { convitesPendentes, criarOrganizacao, inicio } from './inicio.ts';
import type { DependenciasOrganizacao } from './portas.ts';

export type * from './modelos.ts';
export type * from './portas.ts';

type Caso<Funcao> = Ligado<Funcao, DependenciasOrganizacao>;

/** Fachada única que as rotas usam; cada caso de uso mora no arquivo do seu assunto. */
export class OrganizacaoServico {
  readonly inicio: Caso<typeof inicio>;
  readonly criarOrganizacao: Caso<typeof criarOrganizacao>;
  readonly convites: Caso<typeof convitesPendentes>;
  readonly criarEvento: Caso<typeof criarEvento>;
  readonly evento: Caso<typeof painelDoEvento>;
  readonly alterarEvento: Caso<typeof alterarEvento>;
  readonly equipe: Caso<typeof equipeDoEvento>;
  readonly definirMembro: Caso<typeof definirMembro>;
  readonly removerMembro: Caso<typeof removerMembro>;
  readonly convidarParaEvento: Caso<typeof convidarParaEvento>;
  readonly convidarParaOrganizacao: Caso<typeof convidarParaOrganizacao>;
  readonly revogarConvite: Caso<typeof revogarConvite>;
  readonly aceitarConvite: Caso<typeof aceitarConvite>;

  constructor(dependencias: DependenciasOrganizacao) {
    this.inicio = ligar(dependencias, inicio);
    this.criarOrganizacao = ligar(dependencias, criarOrganizacao);
    this.convites = ligar(dependencias, convitesPendentes);
    this.criarEvento = ligar(dependencias, criarEvento);
    this.evento = ligar(dependencias, painelDoEvento);
    this.alterarEvento = ligar(dependencias, alterarEvento);
    this.equipe = ligar(dependencias, equipeDoEvento);
    this.definirMembro = ligar(dependencias, definirMembro);
    this.removerMembro = ligar(dependencias, removerMembro);
    this.convidarParaEvento = ligar(dependencias, convidarParaEvento);
    this.convidarParaOrganizacao = ligar(dependencias, convidarParaOrganizacao);
    this.revogarConvite = ligar(dependencias, revogarConvite);
    this.aceitarConvite = ligar(dependencias, aceitarConvite);
  }
}
