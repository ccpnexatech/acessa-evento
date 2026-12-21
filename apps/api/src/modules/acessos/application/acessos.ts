/** Casos de uso do controle de acesso: regras, credenciais, pacote do leitor, leituras e "Chegou o dia". */
import { credenciaisDoEvento, emitirCredencial, minhasCredenciais, revogarCredencial } from './credenciais.ts';
import { avisosRecebidos, chegouODia } from './hoje.ts';
import { conferirMeia, pacoteDoLeitor } from './leitor.ts';
import { sincronizarLeituras } from './leituras.ts';
import type { DependenciasAcessos } from './portas.ts';
import { definirExcecao, definirRegras, regrasDoEvento, removerExcecao } from './regras.ts';

export { LIMITE_SEM_SINCRONIZAR_MS } from './hoje.ts';
export type * from './modelos.ts';
export type * from './portas.ts';

/** Um caso de uso com as dependências já ligadas: quem chama passa só os próprios argumentos. */
type Ligado<Caso> = Caso extends (dependencias: DependenciasAcessos, ...argumentos: infer Argumentos) => infer Resultado
  ? (...argumentos: Argumentos) => Resultado
  : never;

/** Fachada única que as rotas usam; cada caso de uso mora no arquivo do seu assunto. */
export class AcessosServico {
  readonly regras: Ligado<typeof regrasDoEvento>;
  readonly definirRegras: Ligado<typeof definirRegras>;
  readonly definirExcecao: Ligado<typeof definirExcecao>;
  readonly removerExcecao: Ligado<typeof removerExcecao>;
  readonly credenciais: Ligado<typeof credenciaisDoEvento>;
  readonly emitir: Ligado<typeof emitirCredencial>;
  readonly revogar: Ligado<typeof revogarCredencial>;
  readonly minhas: Ligado<typeof minhasCredenciais>;
  readonly pacote: Ligado<typeof pacoteDoLeitor>;
  readonly conferirMeia: Ligado<typeof conferirMeia>;
  readonly sincronizar: Ligado<typeof sincronizarLeituras>;
  readonly hoje: Ligado<typeof chegouODia>;
  readonly avisos: Ligado<typeof avisosRecebidos>;

  constructor(dependencias: DependenciasAcessos) {
    this.regras = (...argumentos) => regrasDoEvento(dependencias, ...argumentos);
    this.definirRegras = (...argumentos) => definirRegras(dependencias, ...argumentos);
    this.definirExcecao = (...argumentos) => definirExcecao(dependencias, ...argumentos);
    this.removerExcecao = (...argumentos) => removerExcecao(dependencias, ...argumentos);
    this.credenciais = (...argumentos) => credenciaisDoEvento(dependencias, ...argumentos);
    this.emitir = (...argumentos) => emitirCredencial(dependencias, ...argumentos);
    this.revogar = (...argumentos) => revogarCredencial(dependencias, ...argumentos);
    this.minhas = (...argumentos) => minhasCredenciais(dependencias, ...argumentos);
    this.pacote = (...argumentos) => pacoteDoLeitor(dependencias, ...argumentos);
    this.conferirMeia = (...argumentos) => conferirMeia(dependencias, ...argumentos);
    this.sincronizar = (...argumentos) => sincronizarLeituras(dependencias, ...argumentos);
    this.hoje = (...argumentos) => chegouODia(dependencias, ...argumentos);
    this.avisos = (...argumentos) => avisosRecebidos(dependencias, ...argumentos);
  }
}
