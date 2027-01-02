import { CREDENCIAIS, INICIO, PARTICIPACAO } from './fixtures';
import { contagemDeCredenciais, papeisPorExtenso, podeAdministrar, podeLer, semAreas, situacaoDoEvento, tituloDoConvite, portariaDireta } from './modelo';
import type { Convite, EventoOrganizado } from './modelo';

const convite: Convite = { id: 'c', organizacao: 'Organização Exemplo', evento: null, parceiro: null, papeis: ['equipe'], expiraEm: '2027-01-01T00:00:00Z' };
const evento: EventoOrganizado = { slug: 'e', nome: 'Evento', inicio: '2027-03-01', fim: '2027-03-02', publicado: true, demonstracao: false, papeis: ['admin'] };

describe('portaria direta', () => {
  const evento = { slug: 'feira', nome: 'Feira', inicio: '2027-01-10', fim: '2027-01-10', publicado: true, demonstracao: false, papeis: ['credenciamento'] };
  const so = { inicio: { eventos: [evento], convites: [] }, participacoes: [], credenciais: [] };
  it('só quando a pessoa cuida da portaria de um evento e mais nada', () => {
    expect(portariaDireta(so)).toBe('feira');
    expect(portariaDireta({ ...so, inicio: { eventos: [evento, { ...evento, slug: 'b' }], convites: [] } })).toBeNull();
    expect(portariaDireta({ ...so, inicio: { eventos: [{ ...evento, papeis: ['credenciamento', 'conteudo'] }], convites: [] } })).toBeNull();
  });
});

describe('áreas da pessoa', () => {
  it('nomeia o convite pelo parceiro, pelo evento ou pela organização', () => {
    expect(tituloDoConvite({ ...convite, parceiro: 'Xis Med', evento: 'Congresso' })).toBe('Xis Med, no Congresso');
    expect(tituloDoConvite({ ...convite, parceiro: 'Xis Med' })).toBe('Xis Med, no evento');
    expect(tituloDoConvite({ ...convite, evento: 'Congresso' })).toBe('Congresso');
    expect(tituloDoConvite(convite)).toBe('Organização Exemplo');
  });

  it('sabe quando a pessoa ainda não tem área nenhuma', () => {
    const vazio = { inicio: { eventos: [], convites: [] }, participacoes: [], credenciais: [] };
    expect(semAreas(vazio)).toBe(true);
    expect(semAreas({ ...vazio, credenciais: CREDENCIAIS.slice(0, 1).map((credencial) => ({ ...credencial, categoria: 'congressista' })) })).toBe(true);
    expect(semAreas({ inicio: INICIO, participacoes: [PARTICIPACAO], credenciais: CREDENCIAIS })).toBe(false);
  });

  it('papéis por extenso e o que cada papel libera', () => {
    expect(papeisPorExtenso(['admin', 'operacao'])).toBe('Administração, Operação');
    expect(podeLer(['operacao'])).toBe(true);
    expect(podeLer(['financeiro'])).toBe(false);
    expect(podeAdministrar(['dono'])).toBe(true);
    expect(podeAdministrar(['credenciamento'])).toBe(false);
  });

  it('conta credenciais e diz a situação do evento', () => {
    expect(contagemDeCredenciais(1)).toBe('Você tem 1 credencial.');
    expect(contagemDeCredenciais(3)).toBe('Você tem 3 credenciais.');
    expect(situacaoDoEvento(evento)).toBeNull();
    expect(situacaoDoEvento({ ...evento, publicado: false })).toBe('Ainda em rascunho.');
    expect(situacaoDoEvento({ ...evento, demonstracao: true })).toBe('Evento de demonstração.');
  });
});
