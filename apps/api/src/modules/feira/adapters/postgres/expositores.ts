/** A lista pública de expositores e o mapa da feira. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { Linha, RepositorioFeira } from '../../application/feira.ts';

export const repositorioDeExpositores = (banco: Banco): Pick<RepositorioFeira, 'expositores'> => ({
  async expositores(pessoaId, slug) {
    return banco.transacao(pessoaId ? { pessoaId } : {}, async (executor) => {
      const [evento] = await executor.consultar<{ id: string }>('select id from evento where slug = $1', [slug]);
      if (!evento) return null;
      return {
        expositores: await executor.consultar<Linha & Record<string, unknown>>(
          `select parceiro_evento_id as id, nome_exibicao as "nomeExibicao", logo_url as "logoUrl", logo_descricao as "logoDescricao",
                  segmento, frase, destaques, site, nivel, estandes from expositores_publicos($1)`, [evento.id]),
        plantas: await executor.consultar<Linha & Record<string, unknown>>(
          'select id, nome, colunas, linhas, imagem_url as "imagemUrl" from planta where evento_id = $1 order by nome', [evento.id]),
        // O mapa mostra a situação de cada estande, nunca de quem é a reserva.
        estandes: await executor.consultar<Linha & Record<string, unknown>>(
          `select s.id, s.planta_id as "plantaId", s.codigo, s.coluna, s.linha,
                  case when s.situacao = 'reservado' and s.reservado_ate < now() then 'livre' else s.situacao end as situacao,
                  t.nome as tipo, t.largura_m::float8 as "larguraM", t.profundidade_m::float8 as "profundidadeM", t.preco_centavos as "precoCentavos"
           from estande s join tipo_estande t on t.id = s.tipo_estande_id where s.evento_id = $1 order by s.codigo`, [evento.id]),
        segmentos: await executor.consultar<Linha & Record<string, unknown>>('select id, nome from segmento where evento_id = $1 order by nome', [evento.id]),
      };
    });
  },
});
