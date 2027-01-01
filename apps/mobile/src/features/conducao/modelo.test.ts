import { conferir, formularioDe, valoresDo } from './campos';
import { mascaraMomento, momentoEscrito, momentoLido, novoPeriodo } from './momento';
import { RODA } from './fixtures';
import { abaDo, momentoDo, quantasCabem, quantasPessoas } from './modelo';
import { fraseDaSemana } from './semana';
import { resumoDoItem } from './resumoDoItem';
import { PECAS, pecaPorId } from './pecas';

const HOJE = '2027-01-10';

describe('situação do evento', () => {
  it('vai de rascunho a conferência, aberto, já foi ou cancelado', () => {
    expect(momentoDo(RODA, HOJE)).toBe('rascunho');
    expect(momentoDo({ ...RODA, emConferencia: true }, HOJE)).toBe('conferencia');
    expect(momentoDo({ ...RODA, publicado: true }, HOJE)).toBe('aberto');
    expect(momentoDo({ ...RODA, publicado: true }, '2027-05-01')).toBe('foi');
    expect(abaDo({ ...RODA, situacao: 'cancelado' }, HOJE)).toBe('foram');
  });

  it('diz os números em palavras e não inventa previsão', () => {
    expect([quantasPessoas(1), quantasPessoas(3), quantasCabem(80, 80), quantasCabem(3, 80)]).toEqual(['1 pessoa vai', '3 pessoas vão', 'Lotou', 'Cabem mais 77']);
    expect(fraseDaSemana([{ dia: HOJE, novos: 10 }], 10)).toBe('Neste ritmo, lota em uma semana.');
    expect(fraseDaSemana([{ dia: HOJE, novos: 1 }], 500)).toBe('1 pessoa nova nesta semana.');
    expect(fraseDaSemana([{ dia: HOJE, novos: 0 }], 5)).toMatch(/compartilhar/);
    expect(fraseDaSemana([], 0)).toMatch(/^Lotou/);
  });
});

describe('dia e hora', () => {
  it('vai e volta no fuso do evento e recusa o que não existe', () => {
    expect(mascaraMomento('130320270900')).toBe('13/03/2027 09:00');
    expect(momentoLido('13/03/2027 09:00')).toBe('2027-03-13T12:00:00.000Z');
    expect(momentoEscrito('2027-03-13T12:00:00.000Z')).toBe('13/03/2027 09:00');
    expect([momentoLido('31/02/2027 09:00'), momentoLido('13/03/2027 25:00'), momentoLido('')]).toEqual([null, null, null]);
  });

  it('o novo dia mantém a duração', () => {
    expect(novoPeriodo('27/03/2027', RODA)).toEqual({ inicio: '2027-03-27', fim: '2027-03-28' });
    expect(novoPeriodo('27/03', RODA)).toBeNull();
  });
});

describe('peças', () => {
  const vagas = pecaPorId('vagas')?.campos ?? [];

  it('cada peça tem endereço único e diz como funciona', () => {
    expect(new Set(PECAS.map((peca) => peca.id)).size).toBe(PECAS.length);
    expect(PECAS.every((peca) => peca.ajuda.length > 20 && peca.campos.length > 0)).toBe(true);
  });

  it('confere o obrigatório e converte para a API', () => {
    expect(conferir(vagas, formularioDe(vagas))).toEqual({ nome: 'Falta preencher.', vagas: 'Falta preencher.' });
    const formulario = { ...formularioDe(vagas), nome: ' Entrada ', vagas: '80' };
    expect(valoresDo(vagas, formulario, true)).toEqual({ nome: 'Entrada', vagas: 80 });
    expect(valoresDo(vagas, formulario, false)).toEqual({ nome: 'Entrada', vagas: 80, descricao: null });
    expect(resumoDoItem(vagas, { id: '1', nome: 'Entrada', vagas: 80 })).toEqual({ titulo: 'Entrada', descricao: 'Vagas: 80' });
  });

  it('programação lê a hora digitada', () => {
    const campos = pecaPorId('programacao')?.campos ?? [];
    expect(conferir(campos, { ...formularioDe(campos), titulo: 'Abertura', inicio: '13/03', fim: '13/03/2027 10:00' })).toEqual({ inicio: expect.stringMatching(/dia e hora/) });
  });
});
