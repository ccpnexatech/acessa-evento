/** As regras de montar um evento: horas, ajustes, conflitos, leitura de texto e números (feature 14). */
import { escolherResposta, estaLigado, respostaEscolhida, trocarAjuste } from './ajustes';
import { enderecoDo } from './apiDeCriar';
import { diaCurto } from './aparencia';
import { diasDoMes, mesesParaEscolher, nomeDoDia, tocarNoDia } from './calendario';
import { alertaDa, conflitoDa, salaLivre } from './conflitos';
import { diasEscritos, essenciaisDo, horarioEscrito, recadoDoQueFalta } from './essenciais';
import { CONGRESSO, LISTAS_CHEIAS } from './fixtures';
import { andar, duracaoFalada, horaDe, horaGuardada, instanteDo, lugarNoEvento } from './horas';
import { entradaEscrita, precoGuardado, SEM_LIMITE, tiposPara } from './ingresso';
import { itensDa, valoresDoItem } from './itens';
import { lerPessoas, lerProgramacao } from './leitura';
import { LISTAS_VAZIAS } from './modelo';
import type { Atividade, Listas, Palestrante, Sala, TipoDeIngresso } from './modelo';
import { trocasEntre } from './mudancas';
import { depoisDoEvento, dinheiroDo, fraseDoNumero, ritmoDaSemana, semComentario } from './numeros';
import { blocosDoDia, doDia, noRelogio, nomesEmLista } from './programa';
import type { NoRelogio } from './programa';
import { partesDaPrevia } from './previa';
import { contasDoEvento } from './receber';
import { PECAS, configuracaoDa, guiaDa } from './textos';
import { tipoDoEvento, TIPOS } from './textos/tipos';

const HOJE = '2027-01-10';
const listas = { ...LISTAS_VAZIAS, ...LISTAS_CHEIAS } as Listas;
const salas = listas.salas as unknown as readonly Sala[];
const pessoas = listas.palestrantes as unknown as readonly Palestrante[];
const tipos = listas['tipos-ingresso'] as unknown as readonly TipoDeIngresso[];
const atividades = (listas.atividades as unknown as readonly Atividade[]).map((atividade) => noRelogio(atividade, CONGRESSO.inicio));
const nova = (parte: Partial<NoRelogio>): NoRelogio => ({ id: '', titulo: 'Nova', dia: 0, comeca: 600, dura: 60, salaId: 's1', quemFala: [], recursos: [], ...parte });

it('horas vão e voltam, e dão a volta na meia-noite', () => {
  expect([horaGuardada(570), horaDe(570), horaDe(540), andar(0, -30), duracaoFalada(45), duracaoFalada(90), duracaoFalada(120)]).toEqual(['09:30', '9h30', '9h', 1410, '45 min', '1h30', '2h']);
  expect(lugarNoEvento(instanteDo('2027-03-13', 1, 840), '2027-03-13')).toEqual({ dia: 1, minuto: 840 });
});

it('dias escritos como se fala', () => {
  expect(diasEscritos('2027-03-13', '2027-03-14', HOJE)).toBe('13 e 14 de março');
  expect(diasEscritos('2027-03-30', '2027-04-02', HOJE)).toBe('30 de março a 2 de abril');
  expect([horarioEscrito(540, 1080), horarioEscrito(1320, 240)]).toEqual(['9h às 18h', '22h às 4h do dia seguinte']);
  expect([diaCurto('2027-03-13', '2027-03-13'), diaCurto('2027-03-13', '2027-03-16'), diaCurto('2027-03-30', '2027-04-02')]).toEqual(['13 de mar', '13 a 16 mar', 'até 2 abr']);
  expect(nomeDoDia('2027-03-13', 1)).toBe('dom, 14 de mar');
});

it('o calendário começa neste mês, passa do ano e marca começo e fim', () => {
  expect(mesesParaEscolher('2027-11-20').slice(0, 3)).toEqual([{ valor: '2027-11', rotulo: 'nov' }, { valor: '2027-12', rotulo: 'dez' }, { valor: '2028-01', rotulo: 'jan 28' }]);
  const janeiro = diasDoMes('2027-01', HOJE);
  expect([janeiro.length, janeiro[9]?.passou, janeiro[10]?.passou, janeiro[10]?.fala]).toEqual([31, true, false, 'segunda, 11 de janeiro']);
  const comeco = tocarNoDia({ inicio: null, fim: null }, '2027-03-13');
  expect(tocarNoDia(comeco, '2027-03-14')).toEqual({ inicio: '2027-03-13', fim: '2027-03-14' });
  expect(tocarNoDia(comeco, '2027-03-13')).toEqual({ inicio: null, fim: null });
  expect(tocarNoDia(comeco, '2027-03-10')).toEqual({ inicio: '2027-03-10', fim: null });
});

it('ajuste guarda só o que mudou em relação ao que já vem pronto', () => {
  const mudado = trocarAjuste([], 'cupom', 0, true);
  expect(mudado).toEqual(['cupom.0=nao']);
  expect([estaLigado(mudado, 'cupom', 0, true), estaLigado([], 'cupom', 1, false)]).toEqual([false, false]);
  expect(trocarAjuste(mudado, 'cupom', 0, true)).toEqual([]);
  expect(respostaEscolhida(escolherResposta([], 'idade', 4), 'idade')).toBe(4);
  expect(escolherResposta(['idade.escolha=4'], 'idade', 0)).toEqual([]);
});

it('os quatro essenciais dizem o que falta', () => {
  const vazio = essenciaisDo({ ...CONGRESSO, semDia: true, semLugar: true }, [], HOJE);
  expect(vazio.map(({ valor }) => valor)).toEqual(['', '', '', '']);
  expect(recadoDoQueFalta(vazio)).toBe('Ainda faltam 4 itens da lista.');
  expect(recadoDoQueFalta(vazio.slice(0, 2))).toBe('Falta: dia e hora e lugar.');
  const cheio = essenciaisDo({ ...CONGRESSO, recursosOferecidos: ['libras', 'lugar_calmo'] }, tipos, HOJE);
  expect(cheio.map(({ valor }) => valor)).toEqual(['13 e 14 de março, 9h às 18h', 'Centro de Eventos', 'R$\u00a060, 100 vagas', 'Intérprete de Libras, Lugar calmo']);
  expect(essenciaisDo({ ...CONGRESSO, ajustes: ['recursos.visto=sim'] }, [], HOJE)[3]?.valor).toBe('Nada marcado ainda');
});

it('preço cria inteira e meia com 40% dos lugares; em branco é de graça e sem limite', () => {
  expect(tiposPara({ reais: '', vagas: '' })).toEqual([{ nome: 'Entrada', precoCentavos: 0, vagas: SEM_LIMITE, modalidade: 'inteira' }]);
  expect(tiposPara({ reais: '60', vagas: '101' }).map(({ vagas, precoCentavos }) => [vagas, precoCentavos])).toEqual([[60, 6000], [41, 3000]]);
  expect(precoGuardado(tipos)).toEqual({ reais: '60', vagas: '100' });
  expect(entradaEscrita([{ id: 't', nome: 'Entrada', precoCentavos: 0, vagas: SEM_LIMITE, modalidade: 'inteira', ocupadas: 0 }])).toBe('Gratuito, sem limite de vagas');
});

it('cada peça lê e escreve no lugar certo da API', () => {
  expect(itensDa('cupom', listas)).toEqual([{ id: 'c1', textos: ['AMIGOS', '20', '50'], escolha: 'Todos' }]);
  expect(itensDa('equipe', listas)[0]).toEqual({ id: 'm1', textos: ['Joana Reis', 'Convite enviado'], escolha: 'Portaria' });
  expect(valoresDoItem('cupom', { id: '', textos: ['AMIGOS', '20', ''], escolha: 'Todos' })).toEqual({ peca: 'cupom', primeiro: 'AMIGOS', segundo: '20', escolha: 'Todos' });
  expect(valoresDoItem('kit', { id: 'k1', textos: ['Tenda', ''], escolha: 'Com degraus' })).toEqual({ lugar: 'Tenda', quando: null, semDegraus: false });
  expect(itensDa('percursos', { ...listas, percursos: [{ id: 'r1', nome: '5 km', largada: '6h', chegada: null, caminho: 'com_subidas' }] })[0]?.escolha).toBe('Com subida');
});

it('a programação junta o que começa na mesma hora e mostra os buracos', () => {
  const blocos = blocosDoDia(doDia(atividades, 0, salas), 480);
  expect(blocos.map(({ comeca, livreDesde, atividades: juntas }) => [comeca, livreDesde, juntas.length])).toEqual([[540, 480, 1], [780, 600, 2]]);
  expect(nomesEmLista(['Ana', 'Bia', 'Caio'])).toBe('Ana, Bia e Caio');
});

it('sala ocupada oferece começar depois ou empurrar as seguintes; gente repetida avisa', () => {
  expect(conflitoDa(nova({ comeca: 570 }), atividades, salas, pessoas)).toMatchObject({ aviso: 'Auditório está ocupado até 10h.', livreAs: 600 });
  expect(conflitoDa(nova({ comeca: 750, dura: 60 }), atividades, salas, pessoas)).toMatchObject({ aviso: 'Auditório já tem Oficina nesse horário.', livreAs: null, empurradas: [{ id: 'a2', comeca: 810 }] });
  expect(conflitoDa(nova({ comeca: 780, salaId: null, quemFala: ['p1'] }), atividades, salas, pessoas).aviso).toBe('Bruno Lima já está em Sala 1 nesse horário.');
  expect(conflitoDa(nova({ comeca: 660 }), atividades, salas, pessoas).aviso).toBe('');
  expect(alertaDa(nova({ comeca: 540, salaId: 's2', quemFala: ['p1'] }), atividades, salas, pessoas)).toBe('Bruno Lima também está em Auditório');
  expect(salaLivre(salas, atividades, { dia: 0, comeca: 540, dura: 60 })).toBe('s2');
});

it('lê um texto colado, com ou sem fim, e também linhas de planilha', () => {
  const lidas = lerProgramacao('9h Abertura, Auditório\n10h às 11h Oficina de Libras, Sala 1, Bruno Lima\n14h Encerramento\nlinha sem hora\nDia 2\n8:30\tCafé\tPátio', [], 0);
  expect(lidas.map(({ dia, comeca, dura, titulo, sala, quemFala }) => [dia, comeca, dura, titulo, sala, quemFala])).toEqual([
    [0, 540, 60, 'Abertura', 'Auditório', []], [0, 600, 60, 'Oficina de Libras', 'Sala 1', ['Bruno Lima']], [0, 840, 60, 'Encerramento', '', []], [1, 510, 60, 'Café', 'Pátio', []],
  ]);
  expect(lerPessoas('Bruno Lima, professor\n\nCarla')).toEqual([{ nome: 'Bruno Lima', cargo: 'professor' }, { nome: 'Carla', cargo: '' }]);
});

it('o que mudou aparece antes e depois', () => {
  expect(trocasEntre(CONGRESSO, { abre: '10:00', local: 'Centro de Eventos' }, HOJE)).toEqual([{ nome: 'Horário', antes: '9h às 18h', depois: '10h às 18h' }]);
});

it('os números viram frases, sem prometer lotação distante', () => {
  const semana = { dias: [{ dia: '2027-01-09', novos: 30 }, { dia: '2027-01-10', novos: 40 }], recursos: [], opinioes: [] };
  expect(ritmoDaSemana(semana, 312, 352, HOJE)).toBe('No ritmo desta semana, lota na quinta.');
  expect(ritmoDaSemana(semana, 312, 5000, HOJE)).toBe('Nesta semana chegaram 70 pessoas.');
  expect([ritmoDaSemana(semana, 10, 10, HOJE), ritmoDaSemana(semana, 0, 10, HOJE)]).toEqual(['Todos os lugares têm dono.', 'Mande o endereço para as primeiras pessoas.']);
  expect([semComentario([{ nota: 4, texto: null }, { nota: 5, texto: null }, { nota: 5, texto: 'Ótimo' }]), semComentario([{ nota: 5, texto: 'Ótimo' }])]).toEqual(['Mais 2 pessoas deram nota sem comentar: 4,5 de 5, em média.', null]);
  expect([1, 612].map(depoisDoEvento)).toEqual(['pessoa pegou ingresso', 'pessoas pegaram ingresso']);
  expect([fraseDoNumero(312, 400), fraseDoNumero(1, SEM_LIMITE), fraseDoNumero(0, 10)]).toEqual(['pessoas vão. Cabem mais 88', 'pessoa vai.', 'pessoas, por enquanto']);
  expect(dinheiroDo(tipos)).toEqual({ total: 'R$\u00a0660', detalhe: '10 inteira e 2 meia-entrada' });
  expect([contasDoEvento(tipos, false).paga, contasDoEvento(tipos, true).recebe]).toEqual(['R$\u00a066', 'R$\u00a054']);
});

it('a prévia mostra só as peças que estão no evento', () => {
  const partes = partesDaPrevia({ ...CONGRESSO, pecas: ['programacao', 'expositores'] }, listas, atividades);
  expect(partes.map(({ titulo }) => titulo)).toEqual(['Para você participar', 'Programação', 'Expositores']);
  expect(partes[2]?.linhas[0]).toEqual({ nome: 'Cerâmica', detalhe: 'Estande A2' });
  expect(partesDaPrevia({ ...CONGRESSO, pecas: ['expositores'], ajustes: ['expositores.0=nao'] }, listas, atividades)).toHaveLength(1);
});

it('toda peça tem demonstração, e todo tipo sugere peças que existem', () => {
  for (const { id } of PECAS) expect(guiaDa(id)?.campos.length).toBeGreaterThan(1);
  for (const { pecas } of TIPOS) for (const peca of pecas) expect(PECAS.some(({ id }) => id === peca)).toBe(true);
  expect(PECAS.filter(({ id }) => !configuracaoDa(id)).map(({ id }) => id)).toEqual(['programacao', 'salas', 'palestrantes']);
  expect([tipoDoEvento('cultura').id, tipoDoEvento(undefined).id]).toEqual(['exposicao', 'outro']);
  expect(enderecoDo('Forró Pé de Serra', '2027')).toBe('forro-pe-de-serra-2027');
});
