import { avisoDeSaida, mensagemDoErro, rotuloDaConta } from './modelo';

describe('perfil', () => {
  it('avisa quantas entradas se perdem ao sair com fila', () => {
    expect(avisoDeSaida(2).mensagem).toMatch(/^2 entradas/);
    expect(avisoDeSaida(0).titulo).toBe('Sair da conta?');
  });

  it('o cartão da conta diz o e-mail só quando é diferente do nome', () => {
    expect(rotuloDaConta('Ana', 'ana@exemplo.com')).toBe('Você entrou como Ana, ana@exemplo.com.');
    expect(rotuloDaConta('ana@exemplo.com', 'ana@exemplo.com')).toBe('Você entrou como ana@exemplo.com.');
    expect(rotuloDaConta('')).toBe('Você entrou.');
  });

  it('usa a mensagem do erro ou um texto padrão', () => {
    expect(mensagemDoErro(new Error('caiu'), 'padrão')).toBe('caiu');
    expect(mensagemDoErro('?', 'padrão')).toBe('padrão');
  });
});
