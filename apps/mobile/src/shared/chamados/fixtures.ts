/** API falsa dos chamados, para os testes das telas. Ninguém aqui existe. */
import type { ApiChamados } from './api';
import { SEM_CHAMADO } from './tipos';
import type { ChamadoDaEquipe, SituacaoDoChamado } from './tipos';

export const LIVRE: SituacaoDoChamado = { ...SEM_CHAMADO, lugares: ['Entrada principal', 'Sala 2'] };
export const RITA: ChamadoDaEquipe = { id: 'rita', nome: 'Rita Campos', lugar: 'Sala 2', ajudas: ['libras'], situacao: 'esperando', souEu: false, quemVai: null, desde: '2027-01-10T12:00:00Z', mensagem: null };
export const DAVI: ChamadoDaEquipe = { ...RITA, id: 'davi', nome: 'Davi Lima', lugar: null, ajudas: [], mensagem: 'Onde tem água?' };

export const chamadosFalsos = (parcial: Partial<ApiChamados> = {}): ApiChamados => ({
  meu: jest.fn(async () => LIVRE),
  chamar: jest.fn(async (_slug, lugar) => ({ ...LIVRE, chamado: { id: 'meu', lugar, situacao: 'esperando' as const, quemVai: null } })),
  escrever: jest.fn(async (_slug, texto) => ({ ...LIVRE, chamado: { id: 'meu', lugar: null, situacao: 'esperando' as const, quemVai: null }, mensagens: [{ id: 'm1', daEquipe: false, texto, criadaEm: '2027-01-10T12:00:00Z' }] })),
  encerrar: jest.fn(async () => undefined),
  doEvento: jest.fn(async () => [RITA, DAVI]),
  mensagens: jest.fn(async () => [{ id: 'm1', daEquipe: false, texto: 'Onde tem água?', criadaEm: '2027-01-10T12:00:00Z' }]),
  atender: jest.fn(async () => undefined),
  responder: jest.fn(async (_id, texto) => [{ id: 'm1', daEquipe: false, texto: 'Onde tem água?', criadaEm: '2027-01-10T12:00:00Z' }, { id: 'm2', daEquipe: true, texto, criadaEm: '2027-01-10T12:01:00Z' }]),
  ...parcial,
});
