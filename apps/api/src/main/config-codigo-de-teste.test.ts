import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { it } from 'node:test';
import { aleatorioComCodigoDeTeste } from '../modules/conta/adapters/aleatorio.ts';
import { lerConfig } from './config.ts';

const base = {
  DATABASE_URL: 'postgres://local/teste', EMAIL_PROVEDOR: 'dev', CODIGO_DE_TESTE: '123456',
  CHAVES_CIFRA: `1:${randomBytes(32).toString('base64')}`, CHAVE_INDICE: randomBytes(32).toString('base64'),
};

it('o código de teste só existe no ambiente de teste', () => {
  assert.equal(lerConfig({ ...base, AMBIENTE: 'teste' }).banco?.codigoDeTeste, '123456');
  assert.throws(() => lerConfig({ ...base, AMBIENTE: 'producao' }), /só é permitido com AMBIENTE=teste/);
  assert.throws(() => lerConfig(base), /só é permitido com AMBIENTE=teste/);
  assert.throws(() => lerConfig({ ...base, AMBIENTE: 'teste', CODIGO_DE_TESTE: '12' }), /6 números/);
  assert.equal(lerConfig({ ...base, AMBIENTE: 'teste', CODIGO_DE_TESTE: undefined }).banco?.codigoDeTeste, undefined);
});

it('o código fixo vale só para os e-mails de exemplo', () => {
  const aleatorio = aleatorioComCodigoDeTeste('abcdef');
  assert.equal(aleatorio.codigoSeisDigitos('participa@exemplo.invalid'), 'abcdef');
  assert.match(aleatorio.codigoSeisDigitos('gente@exemplo.com.br'), /^\d{6}$/);
});
