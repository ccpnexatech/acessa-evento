import { acontecendoAgora, diaInicial, diaLocal, dias, duracao, hora } from './tempo';
import { atividadeDaVez, porHorario } from './daVez';
import { filtrar } from './filtros';
import { juntar, nomesCurtos, pessoasDaAgenda, recursosFalados } from './quemFala';
import type { Atividade } from './modelo';

const FUSO = 'America/Fortaleza';
const at = (id: string, inicio: string, fim: string, extra: Partial<Atividade> = {}): Atividade => ({
  id, titulo: `Atividade ${id}`, resumo: null, inicio, fim, recursos: [], sala: null, palestrantes: [], ...extra,
});

const lista = [
  at('1', '2026-07-01T12:00:00Z', '2026-07-01T13:00:00Z', { recursos: ['libras', 'legenda'], titulo: 'Abertura do evento' }),
  at('2', '2026-07-01T13:30:00Z', '2026-07-01T14:15:00Z', { recursos: ['audiodescricao'], palestrantes: [{ nome: 'Ana Ribeiro', cargo: null }] }),
  at('3', '2026-07-02T02:30:00Z', '2026-07-02T03:00:00Z', { titulo: 'Sessão noturna de comunicação' }),
  at('4', '2026-07-03T19:00:00Z', '2026-07-03T20:00:00Z', { recursos: ['libras'] }),
];

describe('dias e horários no fuso do evento', () => {
  it('usa o fuso do evento, não o do aparelho', () => {
    expect(diaLocal('2026-07-02T02:30:00Z', FUSO)).toBe('2026-07-01');
    expect(hora('2026-07-01T12:00:00Z', FUSO)).toBe('09:00');
  });

  it('lista os dias com nome curto e extenso', () => {
    const calculadas = dias(lista, FUSO);
    expect(calculadas.map((dia) => dia.id)).toEqual(['2026-07-01', '2026-07-03']);
    expect(calculadas[0]).toMatchObject({ semana: 'Qua', data: '1 jul' });
    expect(calculadas[0]?.extenso).toMatch(/quarta-feira, 1 de julho/);
  });

  it('abre no dia de hoje durante o evento e no primeiro dia antes dele', () => {
    const calculadas = dias(lista, FUSO);
    expect(diaInicial(calculadas, new Date('2026-07-03T15:00:00Z'), FUSO)).toBe('2026-07-03');
    expect(diaInicial(calculadas, new Date('2026-06-20T15:00:00Z'), FUSO)).toBe('2026-07-01');
    expect(diaInicial(calculadas.filter((dia) => dia.id !== '2026-07-02'), new Date('2026-07-02T15:00:00Z'), FUSO)).toBe('2026-07-03');
    expect(diaInicial(calculadas, new Date('2026-08-20T15:00:00Z'), FUSO)).toBe('2026-07-01');
    expect(diaInicial([], new Date(), FUSO)).toBeNull();
  });
});

describe('filtrar', () => {
  const nada = { busca: '', recursos: [], soFavoritas: false } as const;
  it('busca no título e nos palestrantes, sem diferenciar acento', () => {
    expect(filtrar(lista, { ...nada, busca: 'comunicacao' }, new Set()).map((atividade) => atividade.id)).toEqual(['3']);
    expect(filtrar(lista, { ...nada, busca: 'ribeiro' }, new Set()).map((atividade) => atividade.id)).toEqual(['2']);
  });
  it('exige todos os recursos marcados', () => {
    expect(filtrar(lista, { ...nada, recursos: ['libras'] }, new Set()).map((atividade) => atividade.id)).toEqual(['1', '4']);
    expect(filtrar(lista, { ...nada, recursos: ['libras', 'legenda'] }, new Set()).map((atividade) => atividade.id)).toEqual(['1']);
  });
  it('mostra só as favoritas quando pedido', () => {
    expect(filtrar(lista, { ...nada, soFavoritas: true }, new Set(['2'])).map((atividade) => atividade.id)).toEqual(['2']);
  });
});

describe('o que acontece agora', () => {
  const [primeira, segunda] = lista;
  it('em andamento vem primeiro; sem nada correndo, a próxima do dia', () => {
    expect(atividadeDaVez(lista, new Set(), new Date('2026-07-01T12:30:00Z'))).toEqual({ atividade: primeira, emAndamento: true });
    expect(atividadeDaVez(lista, new Set(), new Date('2026-07-01T13:10:00Z'))).toEqual({ atividade: segunda, emAndamento: false });
    expect(atividadeDaVez(lista, new Set(), new Date('2026-08-01T13:10:00Z'))).toBeNull();
  });
  it('entre duas ao mesmo tempo, mostra a que a pessoa escolheu', () => {
    const juntas = [at('a', '2026-07-01T12:00:00Z', '2026-07-01T13:00:00Z'), at('b', '2026-07-01T12:00:00Z', '2026-07-01T13:00:00Z')];
    expect(atividadeDaVez(juntas, new Set(['b']), new Date('2026-07-01T12:30:00Z'))?.atividade.id).toBe('b');
  });
  it('junta por horário e diz até quando vai', () => {
    const horarios = porHorario(lista.slice(0, 2), FUSO, new Date('2026-07-01T12:30:00Z'));
    expect(horarios.map((horario) => horario.titulo)).toEqual(['Agora, até 10h', 'Das 10h30 às 11h15']);
  });
});

describe('quem fala', () => {
  it('escreve nomes e recursos como se fala', () => {
    expect(juntar(nomesCurtos(['Bruno Lima', 'Carla Dias']))).toBe('Bruno e Carla');
    expect(juntar(nomesCurtos(['Ana Lima', 'Bia Sá', 'Caio Reis', 'Davi Melo']))).toBe('Ana, Bia e mais 2');
    expect(recursosFalados(['legenda', 'audiodescricao'])).toBe('Legenda e audiodescrição');
  });
  it('cada pessoa aparece uma vez', () => {
    expect(pessoasDaAgenda([...lista, ...lista]).map((pessoa) => pessoa.nome)).toEqual(['Ana Ribeiro']);
  });
});

describe('duração e "ao vivo" da sessão', () => {
  it('escreve a duração como no design', () => {
    expect(duracao('2026-07-01T12:00:00Z', '2026-07-01T12:45:00Z')).toBe('45 min');
    expect(duracao('2026-07-01T12:00:00Z', '2026-07-01T14:00:00Z')).toBe('2 h');
    expect(duracao('2026-07-01T12:00:00Z', '2026-07-01T13:30:00Z')).toBe('1 h 30');
  });

  it('está ao vivo entre o começo e o fim, sem contar o fim', () => {
    const sessao = { inicio: '2026-07-01T12:00:00Z', fim: '2026-07-01T13:00:00Z' };
    expect(acontecendoAgora(sessao, new Date('2026-07-01T12:30:00Z'))).toBe(true);
    expect(acontecendoAgora(sessao, new Date('2026-07-01T13:00:00Z'))).toBe(false);
    expect(acontecendoAgora(sessao, new Date('2026-07-01T11:59:00Z'))).toBe(false);
  });
});
