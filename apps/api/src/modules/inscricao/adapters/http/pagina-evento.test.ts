import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { DetalheEvento } from '../../domain/inscricao.ts';
import { escapar, paginaDoEvento, periodo, resumoDoEvento } from './pagina-evento.ts';

const EVENTO: DetalheEvento = {
  id: 'e1', slug: 'festa-junina', nome: 'Festa <junina> & "forró"', inicio: '2026-06-20', fim: '2026-06-20', local: 'Praça do Ferreira',
  fuso: 'America/Fortaleza', descricao: '<script>alert(1)</script>', recursosOferecidos: [], inscricoesAbertas: true, destaques: [],
  tipo: 'show', termos: [], capaUrl: 'https://fotos.exemplo/capa.jpg?a=1&b="2"', capaDescricao: 'Quadrilha dançando na praça',
  organizacao: 'Coletivo Exemplo', mesa: [], tipos: [],
};

test('escapar troca os cinco caracteres do HTML', () => {
  assert.equal(escapar(`<a href="x" title='y'>&</a>`), '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
});

test('período igual ao do app', () => {
  assert.equal(periodo('2026-06-20', '2026-06-20'), '20 de junho de 2026');
  assert.equal(periodo('2026-07-01', '2026-07-03'), '1 a 3 de julho de 2026');
  assert.equal(periodo('2026-06-30', '2026-07-02'), '30 de junho a 2 de julho de 2026');
  assert.equal(periodo('2026-12-30', '2027-01-02'), '30 de dezembro de 2026 a 2 de janeiro de 2027');
});

test('resumo só cita acessibilidade quando há', () => {
  assert.equal(resumoDoEvento(EVENTO), '20 de junho de 2026 · Praça do Ferreira');
  assert.equal(resumoDoEvento({ ...EVENTO, recursosOferecidos: ['libras', 'audiodescricao'] }), '20 de junho de 2026 · Praça do Ferreira · Com intérprete de libras, audiodescrição');
});

test('texto do banco nunca vira HTML, e a capa entra com a descrição', () => {
  const html = paginaDoEvento(EVENTO);
  assert.doesNotMatch(html, /<script/i);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /<h1>Festa &lt;junina&gt; &amp; &quot;forró&quot;<\/h1>/);
  assert.match(html, /<meta property="og:image" content="https:\/\/fotos.exemplo\/capa.jpg\?a=1&amp;b=&quot;2&quot;">/);
  assert.match(html, /<img src="[^"]+" alt="Quadrilha dançando na praça">/);
  assert.match(html, /twitter:card" content="summary_large_image"/);
  assert.match(html, /A organização ainda não informou/);
});

test('sem descrição da capa, não há imagem', () => {
  const html = paginaDoEvento({ ...EVENTO, capaDescricao: null });
  assert.doesNotMatch(html, /<img|og:image/);
});
