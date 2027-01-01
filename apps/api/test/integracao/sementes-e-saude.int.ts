import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { criarBancoDeTeste } from '../apoio/banco.ts';
import { semear } from '../../src/shared/db/semeador.ts';
import { Banco } from '../../src/shared/db/banco.ts';
import { verificadorBanco } from '../../src/shared/db/verificador-banco.ts';
import { repositorioInscricao } from '../../src/modules/inscricao/adapters/postgres/repositorio.ts';

const SEMENTES = fileURLToPath(new URL('../../db/sementes', import.meta.url));

test('as sementes (COCAL 2026 e simulação vigente) são idempotentes e ficam visíveis', async () => {
  const b = await criarBancoDeTeste();
  const api = new Banco({ url: b.url, papel: 'app_api' });
  try {
    await semear(b.dono, SEMENTES);
    await semear(b.dono, SEMENTES);
    const eventos = await api.transacao({}, (executor) => executor.consultar<{ slug: string; tema: { cor_primaria: string } }>('select slug, tema from evento order by slug'));
    assert.deepEqual(eventos.map((e) => e.slug), [
      'cocal-2026', 'corrida-todos-2027', 'curso-libras-basico', 'dev-nordeste-2027', 'feira-inclusao-2027',
      'festival-cinema-acessivel', 'forro-acessivel-2027', 'sarau-cordel-2027', 'simulacao-2026',
    ]);
    assert.equal(eventos[0]?.tema.cor_primaria, '#0a5c69');
    // A simulação está vigente e tem sessões a partir de hoje, sem duplicar ao semear de novo.
    const [sim] = await api.transacao({}, (executor) => executor.consultar<{ vigente: boolean; atividades: number; hoje: number; tipos: number }>(
      `select (select (now() at time zone 'America/Fortaleza')::date between inicio + 1 and fim - 1 from evento where slug = 'simulacao-2026') as vigente,
              (select count(*)::int from atividade a join evento e on e.id = a.evento_id where e.slug = 'simulacao-2026') as atividades,
              (select count(*)::int from atividade a join evento e on e.id = a.evento_id
                where e.slug = 'simulacao-2026' and (a.inicio at time zone 'America/Fortaleza')::date = (now() at time zone 'America/Fortaleza')::date) as hoje,
              (select count(*)::int from tipo_ingresso t join evento e on e.id = t.evento_id where e.slug = 'simulacao-2026') as tipos`));
    assert.deepEqual(sim, { vigente: true, atividades: 4, hoje: 2, tipos: 3 });
    // Publicar de novo não deixa organização sem evento (migração 0022).
    const { rows } = await b.dono.query('select count(*)::int as sobrando from organizacao o where not exists (select 1 from evento e where e.organizacao_id = o.id)');
    assert.deepEqual(rows, [{ sobrando: 0 }]);
  } finally {
    await api.fechar();
    await b.apagar();
  }
});

test('vitrine: busca sem acento, filtro por categoria e recurso, e detalhe com a organização (ADR 0042)', async () => {
  const b = await criarBancoDeTeste();
  const api = new Banco({ url: b.url, papel: 'app_api' });
  try {
    await semear(b.dono, SEMENTES);
    const repositorio = repositorioInscricao(api);
    const slugs = async (f: { recurso?: 'libras' | null; tipo?: 'show' | 'curso' | null; busca?: string | null }) =>
      (await repositorio.eventos({ recurso: f.recurso ?? null, tipo: f.tipo ?? null, busca: f.busca ?? null })).map((e) => e.slug);
    assert.deepEqual(await slugs({ busca: 'forro' }), ['forro-acessivel-2027']);
    assert.deepEqual(await slugs({ busca: 'JUAZEIRO' }), ['sarau-cordel-2027']);
    assert.deepEqual(await slugs({ busca: 'tecnologia assistiva' }), ['feira-inclusao-2027']);
    assert.deepEqual(await slugs({ tipo: 'curso' }), ['curso-libras-basico']);
    assert.ok((await slugs({ recurso: 'libras', tipo: 'show' })).includes('forro-acessivel-2027'));
    assert.deepEqual(await slugs({ busca: '100%' }), []);
    const lista = await repositorio.eventos({ recurso: null, tipo: null, busca: null });
    assert.equal(lista.at(-1)?.slug, 'cocal-2026', 'evento que já acabou vai para o fim');
    const forro = lista.find((e) => e.slug === 'forro-acessivel-2027');
    assert.equal(forro?.tipo, 'show');
    assert.deepEqual(forro?.termos, ['forró', 'música', 'noite']);
    // Capa (ADR 0045): as sementes não têm foto; o banco recusa foto sem descrição.
    assert.equal(forro?.capaUrl, null);
    await assert.rejects(b.dono.query(`update evento set capa_url = 'https://exemplo.org/a.jpg' where slug = 'forro-acessivel-2027'`), /evento_capa_com_descricao/);
    await b.dono.query(`update evento set capa_url = 'https://exemplo.org/a.jpg', capa_descricao = 'Palco com bandeirolas' where slug = 'forro-acessivel-2027'`);
    const comCapa = (await repositorio.eventos({ recurso: null, tipo: null, busca: 'forro' }))[0];
    assert.deepEqual([comCapa?.capaUrl, comCapa?.capaDescricao], ['https://exemplo.org/a.jpg', 'Palco com bandeirolas']);
    const detalhe = await repositorio.evento('forro-acessivel-2027', null);
    assert.equal(detalhe?.organizacao, 'Forró Acessível no Dragão');
    assert.deepEqual(detalhe?.mesa, []);
    assert.equal(detalhe?.tipos.length, 1);
  } finally {
    await api.fechar();
    await b.apagar();
  }
});

test('o verificador da /saude responde ok com o banco no ar e falha sem ele', async () => {
  const b = await criarBancoDeTeste({ migrar: false });
  const banco = new Banco({ url: b.url });
  try {
    assert.equal(await verificadorBanco(banco).verificar(), 'ok');
  } finally {
    await banco.fechar();
    await b.apagar();
  }
  const fora = new Banco({ url: 'postgres://ninguem@127.0.0.1:1/nada' });
  await assert.rejects(verificadorBanco(fora).verificar());
  await fora.fechar();
});
