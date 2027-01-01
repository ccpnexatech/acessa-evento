/** O banco de teste cheio de exemplos: 30 eventos coerentes, e nunca por cima de gente de verdade. */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { CifradorAesGcm, lerChaves } from '../../src/shared/cripto/aes-gcm.ts';
import { encherComExemplos } from '../../src/shared/db/demonstracao.ts';
import { semear } from '../../src/shared/db/semeador.ts';
import { criarBancoDeTeste } from '../apoio/banco.ts';
import type { BancoDeTeste } from '../apoio/banco.ts';

const SEMENTES = fileURLToPath(new URL('../../db/sementes', import.meta.url));
const chaves = { CHAVES_CIFRA: `1:${randomBytes(32).toString('base64')}`, CHAVE_INDICE: randomBytes(32).toString('base64') };
const cifrador = new CifradorAesGcm(lerChaves(chaves));

describe('banco de teste cheio de exemplos', () => {
  let banco: BancoDeTeste;
  const numero = async (consulta: string): Promise<number> => {
    const { rows: [linha] } = await banco.dono.query<{ total: number }>(`select (${consulta})::int as total`);
    return linha?.total ?? -1;
  };
  before(async () => {
    banco = await criarBancoDeTeste();
    await semear(banco.dono, SEMENTES);
    await encherComExemplos(banco.dono, cifrador);
  });
  after(async () => { await banco.apagar(); });

  it('cria 30 eventos e rodar de novo não duplica', async () => {
    const eventos = `select count(*) from evento where organizacao_id in (select organizacao_id from organizacao_membro where pessoa_id = md5('demo-pessoa-1')::uuid)`;
    assert.equal(await numero(eventos), 30);
    const ingressos = await numero('select count(*) from ingresso');
    await encherComExemplos(banco.dono, cifrador);
    assert.equal(await numero(eventos), 30);
    assert.equal(await numero('select count(*) from ingresso'), ingressos);
  });

  it('os números fecham', async () => {
    assert.equal(await numero(`select count(*) from tipo_ingresso t join evento e on e.id = t.evento_id where e.organizacao_id in (select organizacao_id from organizacao_membro) and t.ocupadas <> (select count(*) from ingresso i where i.tipo_ingresso_id = t.id and i.cancelado_em is null)`), 0);
    assert.equal(await numero(`select count(*) from checkin c join ingresso i on i.id = c.ingresso_id where c.feito_em < i.emitido_em or i.cancelado_em is not null`), 0);
    assert.equal(await numero(`select count(*) from opiniao o where not exists (select 1 from checkin c join ingresso i on i.id = c.ingresso_id where i.evento_id = o.evento_id and i.pessoa_id = o.pessoa_id)`), 0);
    assert.equal(await numero(`select count(*) from pedido p join pessoa g on g.id = p.pessoa_id where p.criado_em < g.criada_em or p.criado_em > now()`), 0);
    assert.equal(await numero(`select count(*) from pedido_acessibilidade p join evento e on e.id = p.evento_id where p.apagar_apos < current_date or not p.recursos <@ (e.recursos_oferecidos || array['acompanhante'])`), 0);
  });

  it('as contas de exemplo entram pelo e-mail', async () => {
    const { rows: [pessoa] } = await banco.dono.query<{ email_cifrado: Buffer }>('select email_cifrado from pessoa where email_hash = $1',
      [cifrador.indice('participa@exemplo.invalid', 'pessoa.email')]);
    assert.ok(pessoa);
    assert.equal(cifrador.decifrar(pessoa.email_cifrado, 'pessoa.email'), 'participa@exemplo.invalid');
  });

  it('recusa um banco com gente de verdade', async () => {
    await banco.dono.query(`insert into pessoa (id, email_cifrado, email_hash) values (gen_random_uuid(), $1, $2)`, [randomBytes(40), randomBytes(32)]);
    await assert.rejects(encherComExemplos(banco.dono, cifrador), /não são de exemplo/);
  });
});
