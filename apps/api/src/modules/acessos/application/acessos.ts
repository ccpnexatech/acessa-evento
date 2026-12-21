/** Casos de uso do controle de acesso: regras, credenciais, pacote do leitor, leituras e "Chegou o dia". */
import { ligar } from '../../../shared/dominio/ligado.ts';
import type { Ligado } from '../../../shared/dominio/ligado.ts';
import { credenciaisDoEvento, emitirCredencial, minhasCredenciais, revogarCredencial } from './credenciais.ts';
import { avisosRecebidos, chegouODia } from './hoje.ts';
import { conferirMeia, pacoteDoLeitor } from './leitor.ts';
import { sincronizarLeituras } from './leituras.ts';
import type { DependenciasAcessos } from './portas.ts';
import { definirExcecao, definirRegras, regrasDoEvento, removerExcecao } from './regras.ts';

export { LIMITE_SEM_SINCRONIZAR_MS } from './hoje.ts';
export type * from './modelos.ts';
export type * from './portas.ts';

type Caso<Funcao> = Ligado<Funcao, DependenciasAcessos>;

/** Fachada única que as rotas usam; cada caso de uso mora no arquivo do seu assunto. */
export class AcessosServico {
  readonly regras: Caso<typeof regrasDoEvento>;
  readonly definirRegras: Caso<typeof definirRegras>;
  readonly definirExcecao: Caso<typeof definirExcecao>;
  readonly removerExcecao: Caso<typeof removerExcecao>;
  readonly credenciais: Caso<typeof credenciaisDoEvento>;
  readonly emitir: Caso<typeof emitirCredencial>;
  readonly revogar: Caso<typeof revogarCredencial>;
  readonly minhas: Caso<typeof minhasCredenciais>;
  readonly pacote: Caso<typeof pacoteDoLeitor>;
  readonly conferirMeia: Caso<typeof conferirMeia>;
  readonly sincronizar: Caso<typeof sincronizarLeituras>;
  readonly hoje: Caso<typeof chegouODia>;
  readonly avisos: Caso<typeof avisosRecebidos>;

  constructor(dependencias: DependenciasAcessos) {
    this.regras = ligar(dependencias, regrasDoEvento);
    this.definirRegras = ligar(dependencias, definirRegras);
    this.definirExcecao = ligar(dependencias, definirExcecao);
    this.removerExcecao = ligar(dependencias, removerExcecao);
    this.credenciais = ligar(dependencias, credenciaisDoEvento);
    this.emitir = ligar(dependencias, emitirCredencial);
    this.revogar = ligar(dependencias, revogarCredencial);
    this.minhas = ligar(dependencias, minhasCredenciais);
    this.pacote = ligar(dependencias, pacoteDoLeitor);
    this.conferirMeia = ligar(dependencias, conferirMeia);
    this.sincronizar = ligar(dependencias, sincronizarLeituras);
    this.hoje = ligar(dependencias, chegouODia);
    this.avisos = ligar(dependencias, avisosRecebidos);
  }
}
