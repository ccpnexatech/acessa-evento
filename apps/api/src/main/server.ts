/** Ponto de entrada: lê o ambiente, sobe o servidor e encerra com elegância. */
import { readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { LoggerJson } from '../shared/logger.ts';
import { Banco } from '../shared/db/banco.ts';
import { avisarChamados } from '../modules/participacao/application/espera.ts';
import { criarApp, verificadoresPadrao } from './app.ts';
import { lerConfig } from './config.ts';
import { modulosDoBanco } from './ligacoes/todas.ts';
import { agendarManutencao } from './manutencao.ts';
import { relatorDaConfig } from './relator.ts';

const logger = new LoggerJson((linha) => process.stdout.write(linha));

let config;
try {
  config = lerConfig(process.env);
} catch (erro) {
  logger.log('error', 'configuracao_invalida', { erro: (erro as Error).message });
  process.exit(1);
}

const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version?: string };
const versao = version ?? '0.0.0';
const relator = relatorDaConfig(config, versao, logger);
// Erro fora de uma requisição também chega ao Sentry antes de o processo seguir ou cair.
process.on('unhandledRejection', (erro) => {
  logger.log('error', 'promessa_sem_tratamento', { erro: erro instanceof Error ? erro.stack : String(erro) });
  relator.capturar(erro, { etiquetas: { origem: 'unhandledRejection' } });
});

const banco = config.banco ? new Banco({ url: config.banco.url }) : undefined;
const modulos = banco && config.banco ? modulosDoBanco(banco, config.banco, logger) : undefined;
const servidor = criarApp({
  config,
  logger,
  relator,
  relogio: { agoraMs: () => Date.now() },
  versao,
  verificadores: verificadoresPadrao(banco),
  ...modulos,
});

if (banco) agendarManutencao(banco, logger, () => (modulos ? avisarChamados(modulos.participacao) : Promise.resolve()));

servidor.listen(config.porta, () => {
  const { port } = servidor.address() as AddressInfo;
  logger.log('info', 'ouvindo', { porta: port, ambiente: config.ambiente });
});

const encerrar = (sinal: string): void => {
  logger.log('info', 'encerrando', { sinal });
  servidor.close(() => {
    void (banco?.fechar() ?? Promise.resolve()).finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on('SIGTERM', () => encerrar('SIGTERM'));
process.on('SIGINT', () => encerrar('SIGINT'));
