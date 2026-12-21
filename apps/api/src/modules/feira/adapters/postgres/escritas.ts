/** Escritas do expositor: estande, marca e pedidos de serviço. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { RepositorioFeira } from '../../application/feira.ts';
import { MENSAGENS } from './sql.ts';
import type { Confirma } from './sql.ts';

export const repositorioDeEscritas = (ler: Ler, confirma: Confirma): Pick<RepositorioFeira, 'reservar' | 'liberar' | 'salvarPerfil' | 'pedirServico' | 'cancelarPedido' | 'situacaoDoPedido'> => ({
  reservar: (pessoaId, estandeId, id) => confirma(pessoaId, 'select reservar_estande($1, $2) as ok', [estandeId, id]),
  liberar: (pessoaId, estandeId) => confirma(pessoaId, 'select liberar_estande($1) as ok', [estandeId]),
  salvarPerfil: (pessoaId, participacao, valores) => comErroDeBanco(async () => {
    await ler(pessoaId,
      `insert into perfil_expositor (parceiro_evento_id, evento_id, nome_exibicao, logo_url, logo_descricao, segmento_id, frase, destaques, site, contato, publicado)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       on conflict (parceiro_evento_id) do update set nome_exibicao = excluded.nome_exibicao, logo_url = excluded.logo_url,
         logo_descricao = excluded.logo_descricao, segmento_id = excluded.segmento_id, frase = excluded.frase, destaques = excluded.destaques,
         site = excluded.site, contato = excluded.contato, publicado = excluded.publicado`,
      [participacao.id, participacao.evento.id, valores['nomeExibicao'], valores['logoUrl'], valores['logoDescricao'], valores['segmentoId'], valores['frase'], valores['destaques'], valores['site'], valores['contato'], valores['publicado']]);
  }, MENSAGENS),
  pedirServico: (pessoaId, participacao, servicoId, quantidade) => comErroDeBanco(async () => {
    const [linha] = await ler(pessoaId,
      `insert into pedido_servico (evento_id, parceiro_evento_id, servico_feira_id, quantidade) values ($1, $2, $3, $4)
       on conflict (parceiro_evento_id, servico_feira_id) do update set quantidade = excluded.quantidade
       returning id, quantidade, valor_centavos as "valorCentavos", situacao`, [participacao.evento.id, participacao.id, servicoId, quantidade]);
    if (!linha) throw new Error('insert sem linha devolvida');
    return linha;
  }),
  cancelarPedido: (pessoaId, id, servicoId) => comErroDeBanco(async () => (await ler(pessoaId,
    "update pedido_servico set situacao = 'cancelado' where parceiro_evento_id = $1 and servico_feira_id = $2 returning id", [id, servicoId])).length > 0),
  situacaoDoPedido: (pessoaId, eventoId, pedidoId, situacao) => comErroDeBanco(async () => (await ler(pessoaId,
    'update pedido_servico set situacao = $3 where id = $1 and evento_id = $2 returning id', [pedidoId, eventoId, situacao])).length > 0),
});
