/** O que o leitor do portão consulta, e os números de "Chegou o dia". */
import type { MeiaLeitor, PontoHoje, PontoLeitor, ZonaLeitor, RepositorioAcessos } from '../../application/acessos.ts';
import type { Ler } from '../../../../shared/db/ler.ts';

export const repositorioDoLeitor = (ler: Ler): Pick<RepositorioAcessos, 'zonas' | 'pontos' | 'meias' | 'conferirMeia' | 'marcarSincronizado' | 'hoje' | 'numeros'> => ({
  zonas: (pessoaId, eventoId) => ler<ZonaLeitor & Record<string, unknown>>(pessoaId, 'select id, nome, aberta from zona where evento_id = $1 order by ordem, nome', [eventoId]),
  pontos: (pessoaId, eventoId) => ler<PontoLeitor & Record<string, unknown>>(pessoaId,
    'select id, nome, zona_id as "zonaId", tipo, modo from ponto_leitura where evento_id = $1 and ativo order by nome', [eventoId]),
  meias: (pessoaId, eventoId) => ler<MeiaLeitor & Record<string, unknown>>(pessoaId,
    `select m.id, c.id as "credencialId", m.motivo, m.resultado
     from elegibilidade_meia m
     join credencial c on c.evento_id = m.evento_id and c.pessoa_id = m.pessoa_id and c.categoria = 'congressista' and c.revogada_em is null
     where m.evento_id = $1`, [eventoId]),
  conferirMeia: async (pessoaId, eventoId, id, resultado) => (await ler(pessoaId,
    'update elegibilidade_meia set conferida_em = now(), conferida_por = $4, resultado = $3 where id = $1 and evento_id = $2 returning id',
    [id, eventoId, resultado, pessoaId])).length > 0,
  async marcarSincronizado(pessoaId, pontoId) {
    await ler(pessoaId, 'select ponto_leitura_sincronizou($1)', [pontoId]);
  },
  hoje: (pessoaId, eventoId) => ler<PontoHoje & Record<string, unknown>>(pessoaId,
    `select p.id, p.nome, p.zona_id as "zonaId", z.nome as zona, p.tipo, p.modo, p.ativo, p.ultima_sinc_em as "ultimaSincEm",
            coalesce(e.entradas, 0) as entradas, coalesce(e.credenciais, 0) as credenciais, coalesce(e.saidas, 0) as saidas,
            coalesce(e.negadas, 0) as negadas, e.ultima_em as "ultimaLeituraEm"
     from ponto_leitura p
     left join zona z on z.id = p.zona_id
     left join lateral (
       select sum(x.entradas)::int as entradas, sum(x.credenciais)::int as credenciais, sum(x.saidas)::int as saidas,
              sum(x.negadas)::int as negadas, max(x.ultima_em) as ultima_em
       from entradas_por_ponto x where x.ponto_leitura_id = p.id) e on true
     where p.evento_id = $1 order by p.nome`, [eventoId]),
  async numeros(pessoaId, eventoId) {
    const [linha] = await ler<Record<string, number>>(pessoaId,
      'select inscritos, credenciais, entradas, leituras_negadas as "leiturasNegadas" from numeros_do_evento($1)', [eventoId]);
    return linha ?? {};
  },
});
