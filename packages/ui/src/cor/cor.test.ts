/**
 * Garante em código a regra da cartela (ADR 0039): toda chave gera, em todos
 * os modos, só pares legíveis; as chaves não se confundem entre si; e não
 * existe caminho para uma cor fora da lista.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANGULO_DE_OURO, CHAVE_PADRAO, chaves, gerarCartela, matizDoDestaque, modos, nomeValido, nomesDasChaves } from './gerar.ts';
import { coresLegadas } from './legado.ts';
import { contraste } from './contraste.ts';
import { hexParaLch, lch } from './oklch.ts';
import { distancia } from './distancia.ts';
import { validarCartela } from './validar.ts';

test('contraste segue a fórmula da WCAG', () => {
  assert.equal(contraste('#000000', '#ffffff'), 21);
  assert.equal(contraste('#ffffff', '#ffffff'), 1);
  assert.throws(() => contraste('preto', '#ffffff'), /Cor inválida/);
});

test('OKLCH vai e volta sem perder a cor', () => {
  for (const hex of Object.values(chaves)) {
    const { l, c, h } = hexParaLch(hex);
    assert.equal(lch(l, c, h), hex);
  }
});

for (const modo of modos) {
  for (const nome of nomesDasChaves) {
    test(`${modo}: chave ${nome} gera uma cartela sem nenhum par ilegível`, () => {
      const falhas = validarCartela(gerarCartela(nome, modo));
      assert.deepEqual(falhas.map((f) => `${f.frente} sobre ${f.atras}: ${f.razao.toFixed(2)}`), []);
    });
  }
}

for (const modo of modos) {
  // No alto contraste toda marca fica quase preta (10:1 no branco): a legibilidade
  // vence a identidade, então ali basta não serem idênticas.
  const minimo = modo === 'alto-contraste' ? 0.02 : 0.05;
  test(`${modo}: as 8 marcas não se confundem entre si`, () => {
    for (const a of nomesDasChaves) {
      for (const b of nomesDasChaves) {
        if (a >= b) continue;
        const d = distancia(gerarCartela(a, modo).marca, gerarCartela(b, modo).marca);
        assert.ok(d >= minimo, `${a} × ${b}: ΔE ${d.toFixed(3)}`);
      }
    }
  });
  test(`${modo}: o destaque nunca se confunde com erro ou sucesso`, () => {
    for (const nome of nomesDasChaves) {
      const c = gerarCartela(nome, modo);
      for (const status of [c.erro, c.sucesso]) {
        assert.ok(distancia(c.destaque, status) >= 0.1, `${nome}: destaque ${c.destaque} × ${status}`);
      }
    }
  });
}

test('destaque usa o matiz da chave menos o ângulo de ouro, longe de sucesso e erro', () => {
  assert.equal(Math.round(matizDoDestaque(212)), Math.round(212 - ANGULO_DE_OURO));
  // Roxo (299°) daria 161°, colado no verde de sucesso (150°): vai para 185°.
  assert.equal(Math.round(matizDoDestaque(299.2)), 185);
  const chave = hexParaLch(chaves.petroleo).h;
  const destaque = hexParaLch(gerarCartela('petroleo', 'claro').destaque).h;
  const esperado = (chave - ANGULO_DE_OURO + 360) % 360;
  assert.ok(Math.abs(destaque - esperado) < 3, `${destaque.toFixed(1)}° × ${esperado.toFixed(1)}°`);
});

test('a cartela é fechada: nome desconhecido, hex ou vazio caem na chave padrão', () => {
  assert.equal(nomeValido('azul'), 'azul');
  for (const intruso of ['#ff00ff', 'rosa', '', undefined, null, 42, 'toString', '__proto__']) {
    assert.equal(nomeValido(intruso), CHAVE_PADRAO);
  }
  assert.equal(gerarCartela('#ff00ff', 'claro'), gerarCartela(CHAVE_PADRAO, 'claro'));
});

test('a referência do kit (petróleo, claro) continua igual', () => {
  const c = gerarCartela('petroleo', 'claro');
  assert.deepEqual(
    [c.fundo, c.superficieSuave, c.texto, c.textoSuave, c.marca, c.marcaSuave, c.destaque, c.sucesso, c.erro],
    ['#f4f7f8', '#e4ebed', '#0b1315', '#5c6567', '#0a5c69', '#caf0f8', '#f9ac26', '#057743', '#ae453d'],
  );
});

// Os pares que as telas antigas usam, com os nomes antigos, também passam.
const LEGADO = [
  ['ink900', 'surface000'], ['ink900', 'surface100'], ['ink900', 'surface200'],
  ['ink600', 'surface000'], ['ink600', 'surface100'], ['ink600', 'surface200'],
  ['onPrimary', 'primary600'], ['onPrimary', 'primary700'], ['primary700', 'primary100'], ['primary700', 'primary050'],
  ['onAccent', 'accent400'],
  ['success700', 'success100'], ['warning700', 'warning100'], ['danger700', 'danger100'],
] as const;

for (const modo of modos) {
  for (const nome of nomesDasChaves) {
    test(`${modo}: ${nome} mantém os pares dos nomes antigos`, () => {
      const c = coresLegadas(gerarCartela(nome, modo));
      for (const [frente, atras] of LEGADO) {
        const r = contraste(c[frente], c[atras]);
        assert.ok(r >= 4.5, `${frente} sobre ${atras}: ${r.toFixed(2)}`);
      }
      assert.ok(contraste(c.borderControl, c.surface000) >= 3);
    });
  }
}
