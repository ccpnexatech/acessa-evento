/** API falsa da participação, para os testes das telas. */
import type { ApiParticipacao, Relacao } from './api';

export const SEM_NADA: Relacao = { salvo: false, espera: null, foi: false, opiniao: null, ingresso: null };

export const participacaoFalsa = (parcial: Partial<ApiParticipacao> = {}): ApiParticipacao => ({
  relacao: jest.fn(async () => SEM_NADA),
  salvos: jest.fn(async () => []),
  salvar: jest.fn(async () => undefined),
  esperar: jest.fn(async () => undefined),
  desistir: jest.fn(async () => 0),
  denunciar: jest.fn(async () => undefined),
  opinar: jest.fn(async () => undefined),
  avisos: jest.fn(async () => []),
  marcarLidos: jest.fn(async () => undefined),
  ...parcial,
});
