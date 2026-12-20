import { erroDoCodigo, erroDoEmail, erroDoNomeCracha, limparCodigo } from './regras';

describe('regras do acesso', () => {
  it('aceita e-mail com @ e domínio', () => {
    expect(erroDoEmail(' pessoa@exemplo.com.br ')).toBeNull();
    expect(erroDoEmail('pessoa@exemplo')).toMatch(/Confira o e-mail/);
  });

  it('código tem 6 números; ao digitar, sobra só número', () => {
    expect(erroDoCodigo('123456')).toBeNull();
    expect(erroDoCodigo('12345')).toMatch(/6 números/);
    expect(limparCodigo('12-34 56 7')).toBe('123456');
  });

  it('nome do crachá entre 3 e 60 letras', () => {
    expect(erroDoNomeCracha('  Ana ')).toBeNull();
    expect(erroDoNomeCracha('Al')).toMatch(/3 a 60/);
    expect(erroDoNomeCracha('a'.repeat(61))).toMatch(/3 a 60/);
  });
});
