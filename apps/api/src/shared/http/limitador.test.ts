import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarLimitador, ipDoCliente } from './limitador.ts';

const relogio = () => {
  let t = 1_000_000;
  return { agoraMs: () => t, avancar: (ms: number) => void (t += ms) };
};

test('deixa passar até o limite por minuto e bloqueia o resto, com o tempo de espera', () => {
  const r = relogio();
  const l = criarLimitador({ porMinuto: 3, sensiveisPorMinuto: 1, agoraMs: r.agoraMs });
  for (let i = 0; i < 3; i++) assert.deepEqual(l.decidir('1.1.1.1', 'GET', '/eventos'), { permitido: true });
  r.avancar(20_000);
  assert.deepEqual(l.decidir('1.1.1.1', 'GET', '/eventos'), { permitido: false, tenteEmSegundos: 40 });
  // Outro IP tem a própria cota.
  assert.deepEqual(l.decidir('2.2.2.2', 'GET', '/eventos'), { permitido: true });
  // A janela vira e a cota volta.
  r.avancar(40_000);
  assert.deepEqual(l.decidir('1.1.1.1', 'GET', '/eventos'), { permitido: true });
});

test('rotas do código de acesso têm cota menor, e a /saude nunca é limitada', () => {
  const r = relogio();
  const l = criarLimitador({ porMinuto: 100, sensiveisPorMinuto: 2, agoraMs: r.agoraMs });
  assert.equal(l.decidir('1.1.1.1', 'POST', '/acesso/codigo').permitido, true);
  assert.equal(l.decidir('1.1.1.1', 'POST', '/acesso/entrar').permitido, true);
  assert.equal(l.decidir('1.1.1.1', 'POST', '/acesso/codigo').permitido, false);
  assert.equal(l.decidir('1.1.1.1', 'GET', '/eventos').permitido, true);
  for (let i = 0; i < 500; i++) assert.equal(l.decidir('1.1.1.1', 'GET', '/saude').permitido, true);
});

test('limite zero desliga o limitador', () => {
  const l = criarLimitador({ porMinuto: 0, sensiveisPorMinuto: 0 });
  for (let i = 0; i < 50; i++) assert.equal(l.decidir('1.1.1.1', 'POST', '/acesso/codigo').permitido, true);
});

test('limpa janelas vencidas quando o mapa enche, sem perder as vigentes', () => {
  const r = relogio();
  const l = criarLimitador({ porMinuto: 1, sensiveisPorMinuto: 1, agoraMs: r.agoraMs });
  for (let i = 0; i < 10_000; i++) l.decidir(`10.0.${Math.floor(i / 256)}.${i % 256}`, 'GET', '/x');
  r.avancar(61_000);
  assert.equal(l.decidir('9.9.9.9', 'GET', '/x').permitido, true);
  assert.equal(l.decidir('9.9.9.9', 'GET', '/x').permitido, false);
  assert.equal(l.decidir('10.0.0.0', 'GET', '/x').permitido, true);
});

test('IP: confia só no último salto do X-Forwarded-For quando há proxy', () => {
  assert.equal(ipDoCliente('6.6.6.6, 3.3.3.3', '10.0.0.1', true), '3.3.3.3');
  assert.equal(ipDoCliente('6.6.6.6, 3.3.3.3', '10.0.0.1', false), '10.0.0.1');
  assert.equal(ipDoCliente(undefined, '10.0.0.1', true), '10.0.0.1');
  assert.equal(ipDoCliente(' , ', undefined, true), 'desconhecido');
});
