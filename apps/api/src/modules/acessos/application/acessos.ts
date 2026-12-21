/** Casos de uso do controle de acesso: regras, credenciais, pacote do leitor, leituras e "Chegou o dia". */
import { classeDeFachada } from '../../../shared/dominio/ligado.ts';
import { credenciaisDoEvento, emitirCredencial, minhasCredenciais, revogarCredencial } from './credenciais.ts';
import { avisosRecebidos, chegouODia } from './hoje.ts';
import { conferirMeia, pacoteDoLeitor } from './leitor.ts';
import { sincronizarLeituras } from './leituras.ts';
import type { DependenciasAcessos } from './portas.ts';
import { definirExcecao, definirRegras, regrasDoEvento, removerExcecao } from './regras.ts';

export { LIMITE_SEM_SINCRONIZAR_MS } from './hoje.ts';
export type * from './modelos.ts';
export type * from './portas.ts';

const CASOS = {
  regras: regrasDoEvento, definirRegras, definirExcecao, removerExcecao, credenciais: credenciaisDoEvento,
  emitir: emitirCredencial, revogar: revogarCredencial, minhas: minhasCredenciais, pacote: pacoteDoLeitor,
  conferirMeia, sincronizar: sincronizarLeituras, hoje: chegouODia, avisos: avisosRecebidos,
};

/** Fachada única que as rotas usam; cada caso de uso mora no arquivo do seu assunto. */
export class AcessosServico extends classeDeFachada<DependenciasAcessos, typeof CASOS>(CASOS) {}
