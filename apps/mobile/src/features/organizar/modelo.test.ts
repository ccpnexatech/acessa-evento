import { RASCUNHO_VAZIO, podeCriarEm } from './modelo';
import { dataIso, mascaraData, slugDoNome, termosDoTexto } from './campos';
import { errosDaOrganizacao, errosDoEvento } from './validacao';
import { capaDoRascunho, errosDaCapa } from './capa';

describe('montar meu evento', () => {
  it('lê datas do jeito brasileiro e recusa data que não existe', () => {
    expect(dataIso('5/3/2027')).toBe('2027-03-05');
    expect(dataIso('31/02/2027')).toBeNull();
    expect(dataIso('2027-03-05')).toBeNull();
    expect(mascaraData('05032027')).toBe('05/03/2027');
    expect(mascaraData('0503')).toBe('05/03');
  });

  it('gera o endereço sem acento e com o ano', () => {
    expect(slugDoNome('Forró Pé de Serra!', '2027')).toBe('forro-pe-de-serra-2027');
    expect(slugDoNome('Festival 2027', '2027')).toBe('festival-2027');
    expect(slugDoNome('***', '2027')).toBe('evento-2027');
  });

  it('termos seguem as regras da API', () => {
    expect(termosDoTexto('Forró, forró, a, pé de serra ,  xote')).toEqual(['forró', 'pé de serra', 'xote']);
    expect(termosDoTexto('a1,b2,c3,d4,e5,f6,g7,h8,i9')).toHaveLength(8);
  });

  it('só dono ou admin cria evento na organização', () => {
    expect(podeCriarEm({ id: 'o', nome: 'X', papeis: ['admin'] })).toBe(true);
    expect(podeCriarEm({ id: 'o', nome: 'X', papeis: ['credenciamento'] })).toBe(false);
  });

  it('diz o que falta em texto, campo a campo', () => {
    expect(errosDaOrganizacao(RASCUNHO_VAZIO)).toEqual({ nomeOrganizacao: expect.any(String) });
    expect(errosDaOrganizacao({ ...RASCUNHO_VAZIO, organizacaoId: 'o1' })).toEqual({});
    expect(Object.keys(errosDoEvento(RASCUNHO_VAZIO, '2026-12-20')).sort()).toEqual(['fim', 'inicio', 'local', 'nome', 'tipo']);
    const ok = { ...RASCUNHO_VAZIO, nome: 'Forró', tipo: 'show' as const, inicio: '10/01/2027', fim: '11/01/2027', local: 'Fortaleza' };
    expect(errosDoEvento(ok, '2026-12-20')).toEqual({});
    expect(errosDoEvento({ ...ok, fim: '09/01/2027' }, '2026-12-20').fim).toMatch(/depois/);
    expect(errosDoEvento({ ...ok, inicio: '10/01/2026' }, '2026-12-20').inicio).toMatch(/passou/);
  });

  it('capa: endereço https e descrição sempre juntos, como a API (ADR 0045)', () => {
    const rascunho = { ...RASCUNHO_VAZIO, capaUrl: ' https://exemplo.org/capa.jpg ', capaDescricao: ' Palco com bandeirolas ' };
    expect(errosDaCapa(RASCUNHO_VAZIO)).toEqual({});
    expect(errosDaCapa(rascunho)).toEqual({});
    expect(capaDoRascunho(rascunho)).toEqual({ capaUrl: 'https://exemplo.org/capa.jpg', capaDescricao: 'Palco com bandeirolas' });
    expect(capaDoRascunho(RASCUNHO_VAZIO)).toBeNull();
    expect(errosDaCapa({ ...rascunho, capaUrl: 'http://exemplo.org/a.jpg' }).capaUrl).toMatch(/https/);
    expect(errosDaCapa({ ...rascunho, capaUrl: '' }).capaUrl).toMatch(/apague a descrição/);
    expect(errosDaCapa({ ...rascunho, capaDescricao: 'foto' }).capaDescricao).toMatch(/Quem não enxerga/);
  });
});
