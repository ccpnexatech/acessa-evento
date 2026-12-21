/** Casos de uso da feira, do portal do expositor e dos contratos (feature 10). As regras de negócio que não podem falhar estão no banco (ADR 0028). */
import { classeDeFachada } from '../../../shared/dominio/ligado.ts';
import { assinarContrato, cancelarContrato, enviarContrato, meusContratos } from './assinatura.ts';
import { alterarContrato, contratosDoEvento, criarContrato } from './contratos.ts';
import { cancelarPedido, liberarEstande, pedirServico, reservarEstande } from './espaco.ts';
import { convidar, emitirCredencial, salvarMontagem, salvarPerfil } from './marca.ts';
import { analisarMontagem, expositores, feiraDoEvento, situacaoDoPedido } from './organizacao.ts';
import { espacoDoExpositor, portal } from './portal.ts';
import type { DependenciasFeira } from './portas.ts';

export type * from './modelos.ts';
export type * from './portas.ts';

const CASOS = {
  feira: feiraDoEvento, analisarMontagem, situacaoDoPedido, expositores,
  portal, participacao: espacoDoExpositor,
  reservar: reservarEstande, liberar: liberarEstande, pedirServico, cancelarPedido,
  salvarPerfil, salvarMontagem, convidar, emitirCredencial,
  contratos: contratosDoEvento, criarContrato, alterarContrato,
  enviarContrato, cancelarContrato, assinarContrato, meusContratos,
};

/** Fachada única que as rotas usam; cada caso de uso mora no arquivo do seu assunto. */
export class FeiraServico extends classeDeFachada<DependenciasFeira, typeof CASOS>(CASOS) {}
