/** Eventos e pessoas falsos de quem organiza, para os testes das telas. */
import type { ApiConducao } from './api';
import type { MeuEvento, PessoaDoEvento } from './modelo';

export const RODA: MeuEvento = {
  slug: 'roda-de-libras', nome: 'Roda de Libras', inicio: '2027-03-13', fim: '2027-03-14', local: 'Praça', publicado: false, demonstracao: false,
  papeis: ['dono'], tipo: 'encontro', arte: 'libras', situacao: 'confirmado', emConferencia: false, confirmados: 0, vagas: 80, abre: '09:00', fecha: '18:00',
};
export const PESSOA: PessoaDoEvento = { id: 'i1', nome: 'Bia Teste', tipo: 'Inteira', valorCentavos: 6000, compradoEm: '2027-01-02T12:00:00Z', entrou: false, devolvido: false };

export const conducaoFalsa = (parcial: Partial<ApiConducao> = {}): ApiConducao => ({
  meusEventos: jest.fn(async () => [RODA]),
  pessoas: jest.fn(async () => [PESSOA]),
  reenviar: jest.fn(async () => undefined),
  devolver: jest.fn(async () => undefined),
  avisar: jest.fn(async () => undefined),
  adiar: jest.fn(async () => undefined),
  cancelar: jest.fn(async () => undefined),
  ...parcial,
});
