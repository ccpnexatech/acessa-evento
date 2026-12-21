/** O que o portal mostra de cada participação: estandes, marca, serviços, montagem, equipe e contratos. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { RepositorioFeira } from '../../application/feira.ts';
import { CONTRATO } from './sql.ts';

export const repositorioDoEspaco = (ler: Ler): Pick<RepositorioFeira, 'estandesDe' | 'perfil' | 'pedidos' | 'montagem' | 'equipe' | 'contratosDe'> => ({
  estandesDe: (pessoaId, id) => ler(pessoaId,
    `select s.id, s.codigo, s.situacao, s.reservado_ate as "reservadoAte", s.valor_centavos as "valorCentavos", t.nome as tipo,
            t.largura_m::float8 as "larguraM", t.profundidade_m::float8 as "profundidadeM"
     from estande s join tipo_estande t on t.id = s.tipo_estande_id where s.parceiro_evento_id = $1 order by s.codigo`, [id]),
  async perfil(pessoaId, id) {
    const [linha] = await ler(pessoaId,
      `select nome_exibicao as "nomeExibicao", logo_url as "logoUrl", logo_descricao as "logoDescricao", segmento_id as "segmentoId",
              frase, destaques, site, contato, publicado from perfil_expositor where parceiro_evento_id = $1`, [id]);
    return linha ?? null;
  },
  pedidos: (pessoaId, id) => ler(pessoaId,
    `select participacao.id, p.servico_feira_id as "servicoId", s.nome as servico, s.unidade, p.quantidade, p.valor_centavos as "valorCentavos", p.situacao
     from pedido_servico p join servico_feira s on s.id = p.servico_feira_id where p.parceiro_evento_id = $1 order by s.nome`, [id]),
  async montagem(pessoaId, id) {
    const [linha] = await ler(pessoaId,
      `select tipo, montadora, projeto_url as "projetoUrl", art_rrt as "artRrt", termo_aceito_em as "termoAceitoEm", situacao, observacao
       from montagem where parceiro_evento_id = $1`, [id]);
    return linha ?? null;
  },
  equipe: (pessoaId, id) => comErroDeBanco(() => ler(pessoaId,
    `select pessoa_id as "pessoaId", nome, papel, credencial_id as "credencialId", credencial_revogada as "credencialRevogada"
     from equipe_do_parceiro($1)`, [id])),
  contratosDe: (pessoaId, id) => ler(pessoaId, `select ${CONTRATO} from contrato c where c.parceiro_evento_id = $1 order by c.criado_em desc`, [id]),
});
