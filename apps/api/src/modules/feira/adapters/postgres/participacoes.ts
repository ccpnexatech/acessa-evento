/** O evento da feira, os parceiros nele e as participações que a pessoa enxerga. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { EventoFeira, Linha, Resumo, RepositorioFeira } from '../../application/feira.ts';
import { PARTICIPACAO, paraParticipacao } from './sql.ts';
import type { LinhaParticipacao } from './sql.ts';

export const repositorioDeParticipacoes = (ler: Ler): Pick<RepositorioFeira, 'evento' | 'parceirosDoEvento' | 'minhasParticipacoes' | 'participacao' | 'resumo' | 'niveis'> => ({
  async evento(pessoaId, slug) {
    const [linha] = await ler<EventoFeira & Record<string, unknown>>(pessoaId,
      `select e.id, e.slug, e.nome, e.organizacao_id as "organizacaoId", o.nome as organizacao
       from evento e join organizacao o on o.id = e.organizacao_id where e.slug = $1`, [slug]);
    return linha ?? null;
  },
  parceirosDoEvento: (pessoaId, eventoId) => comErroDeBanco(() => ler<Linha & Record<string, unknown>>(pessoaId,
    `select parceiro_evento_id as "parceiroEventoId", parceiro, categoria, situacao, estandes, area_m2::float8 as "areaM2",
            investimento_centavos as "investimentoCentavos", nivel, credenciais_direito as "credenciaisDireito",
            credenciais_emitidas as "credenciaisEmitidas", montagem, contrato, servicos_centavos as "servicosCentavos"
     from parceiros_do_evento($1)`, [eventoId])),
  minhasParticipacoes: async (pessoaId) => (await ler<LinhaParticipacao & Record<string, unknown>>(pessoaId,
    `${PARTICIPACAO} where exists (select 1 from membro_parceiro m where m.parceiro_evento_id = pe.id and m.pessoa_id = $1) order by e.inicio desc, 2`, [pessoaId])).map(paraParticipacao),
  async participacao(pessoaId, id) {
    const [linha] = await ler<LinhaParticipacao & Record<string, unknown>>(pessoaId, `${PARTICIPACAO} where pe.id = $2`, [pessoaId, id]);
    return linha ? paraParticipacao(linha) : null;
  },
  async resumo(pessoaId, id) {
    const [linha] = await ler<Resumo & Record<string, unknown>>(pessoaId,
      `select estandes, area_m2::float8 as "areaM2", investimento_centavos as "investimentoCentavos", nivel,
              credenciais_direito as "credenciaisDireito" from resumo_do_expositor($1)`, [id]);
    return linha ?? { estandes: 0, areaM2: 0, investimentoCentavos: 0, nivel: null, credenciaisDireito: 0 };
  },
  niveis: (pessoaId, eventoId) => ler(pessoaId,
    `select nome, investimento_minimo_centavos as "investimentoMinimoCentavos", beneficios
     from nivel_expositor where evento_id = $1 order by investimento_minimo_centavos`, [eventoId]),
});
