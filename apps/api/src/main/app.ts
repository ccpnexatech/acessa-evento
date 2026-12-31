/**
 * Raiz de composição: o único lugar que conhece todas as implementações
 * concretas e as liga às portas. Trocar uma peça = mudar só aqui e em ligacoes/.
 */
import type { Server } from 'node:http';
import { Roteador } from '../shared/http/roteador.ts';
import { criarServidor } from '../shared/http/servidor.ts';
import { criarLimitador } from '../shared/http/limitador.ts';
import { ConsultarSaude } from '../modules/saude/application/consultar-saude.ts';
import { registrarRotasSaude } from '../modules/saude/adapters/http/rotas-saude.ts';
import { registrarRotasConta } from '../modules/conta/adapters/http/rotas-conta.ts';
import type { Dependencias } from './dependencias.ts';
import { identificacao } from './identificacao.ts';
import { relatorDaConfig } from './relator.ts';
import { registrarRotasDaOrganizacao } from './rotas-da-organizacao.ts';
import { registrarRotasDaPessoa } from './rotas-da-pessoa.ts';

export type { Dependencias } from './dependencias.ts';
export { identificacao } from './identificacao.ts';
export { dependenciasConta, enviadorDeTexto } from './ligacoes/conta.ts';
export { assinadorQr, dependenciasInscricao } from './ligacoes/inscricao.ts';
export { dependenciasConducao, dependenciasParticipacao } from './ligacoes/picote.ts';
export { dependenciasAcessos, dependenciasCredenciamento } from './ligacoes/portao.ts';
export { dependenciasAssistente, dependenciasCadastros, dependenciasFeira, dependenciasOrganizacao, dependenciasProgramacao, verificadoresPadrao } from './ligacoes/modulos.ts';

export function criarApp(dependencias: Dependencias): Server {
  const { config, conta, relogio, versao } = dependencias;
  const roteador = new Roteador();
  const saude = new ConsultarSaude(dependencias.verificadores ?? [], relogio, { versao, iniciadoEmMs: relogio.agoraMs(), limiteMs: 2_000 });
  registrarRotasSaude(roteador, saude);
  // Os outros módulos exigem o módulo conta, para identificar a pessoa.
  if (conta) {
    registrarRotasConta(roteador, conta);
    registrarRotasDaPessoa(roteador, dependencias, identificacao(conta));
    registrarRotasDaOrganizacao(roteador, dependencias, identificacao(conta));
  }
  return criarServidor({
    roteador,
    logger: dependencias.logger,
    corsOrigens: config.corsOrigens,
    producao: config.ambiente === 'producao',
    relator: dependencias.relator ?? relatorDaConfig(config, versao, dependencias.logger),
    ...(config.limite ? { limitador: criarLimitador(config.limite), confiarProxy: config.limite.confiarProxy } : {}),
  });
}

