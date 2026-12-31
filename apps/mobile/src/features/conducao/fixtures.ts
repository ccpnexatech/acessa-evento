/** Evento e API falsos da condução, para os testes das telas. */
import type { ApiConducao } from './api';
import type { EventoConduzido, PessoaDoEvento } from './modelo';

export const RODA: EventoConduzido = {
  slug: 'roda-de-libras', nome: 'Roda de Libras', inicio: '2027-03-13', fim: '2027-03-14', local: 'Praça', descricao: null, publicado: false, demonstracao: false,
  papeis: ['dono'], tipo: 'encontro', arte: 'libras', situacao: 'confirmado', emConferencia: false, confirmados: 0, vagas: 80, inscricoesAbertas: true, recursosOferecidos: ['libras'],
};
export const PESSOA: PessoaDoEvento = { id: 'i1', nome: 'Bia Teste', tipo: 'Entrada', valorCentavos: 0, compradoEm: '2027-01-02T12:00:00Z', entrou: false, devolvido: false };

export const conducaoFalsa = (parcial: Partial<ApiConducao> = {}): ApiConducao => ({
  meusEventos: jest.fn(async () => [RODA]),
  evento: jest.fn(async () => RODA),
  alterar: jest.fn(async () => undefined),
  abrir: jest.fn(async () => 'aberto' as const),
  adiar: jest.fn(async () => 2),
  cancelar: jest.fn(async () => 2),
  pessoas: jest.fn(async () => [PESSOA]),
  reenviar: jest.fn(async () => undefined),
  devolver: jest.fn(async () => undefined),
  semana: jest.fn(async () => ({ dias: [{ dia: '2027-01-02', novos: 4 }], recursos: [{ recurso: 'libras', quantidade: null }], opinioes: [{ nota: 5, texto: 'Adorei' }] })),
  itens: jest.fn(async () => []),
  criarItem: jest.fn(async () => undefined),
  alterarItem: jest.fn(async () => undefined),
  apagarItem: jest.fn(async () => undefined),
  ...parcial,
});
