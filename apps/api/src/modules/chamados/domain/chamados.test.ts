import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarAcao, validarChamado, validarMensagem } from './chamados.ts';

test('chamar pede o lugar e aceita só as ajudas do app', () => {
  assert.deepEqual(validarChamado({ lugar: ' Sala 2 ', ajudas: ['libras', 'libras'] }), { lugar: 'Sala 2', ajudas: ['libras'] });
  assert.deepEqual(validarChamado({ lugar: 'Portão B' }), { lugar: 'Portão B', ajudas: [] });
  assert.throws(() => validarChamado({}), /Onde você está/);
  assert.throws(() => validarChamado({ lugar: 'Sala 2', ajudas: ['foguete'] }), /O que ajuda você/);
});

test('mensagem vazia ou comprida demais não vai', () => {
  assert.equal(validarMensagem({ texto: 'Onde tem água?' }), 'Onde tem água?');
  assert.throws(() => validarMensagem({ texto: '  ' }));
  assert.throws(() => validarMensagem({ texto: 'a'.repeat(501) }));
});

test('a equipe só diz que vai, que achou ou que passa', () => {
  assert.equal(validarAcao({ acao: 'vou' }), 'a_caminho');
  assert.throws(() => validarAcao({ acao: 'toString' }));
  assert.throws(() => validarAcao(null));
});
