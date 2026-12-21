/** Adaptador Postgres da inscrição; a RLS e as funções do banco garantem vagas e posse. */
import type { Banco, Executor } from '../../../../shared/db/banco.ts';
import type { RepositorioInscricao } from '../../application/casos-de-uso.ts';
import type { DetalheEvento, IngressoSalvo, Pedido, ResumoEvento } from '../../domain/inscricao.ts';

const CAMPOS_EVENTO = `e.id, e.slug, e.nome, to_char(e.inicio, 'YYYY-MM-DD') as inicio, to_char(e.fim, 'YYYY-MM-DD') as fim,
  e.local, e.recursos_oferecidos as "recursosOferecidos", e.inscricoes_abertas as "inscricoesAbertas", e.tipo, e.termos,
  e.capa_url as "capaUrl", e.capa_descricao as "capaDescricao"`;

const CAMPOS_PEDIDO = `id, status, metodo, valor_centavos as "valorCentavos", tipo_ingresso_id as "tipoIngressoId", evento_id as "eventoId"`;

const SELECT_INGRESSO = `select i.id, i.evento_id as "eventoId", t.nome as tipo, p.nome_cracha as nome, i.emitido_em as "emitidoEm",
  json_build_object('slug', e.slug, 'nome', e.nome, 'inicio', to_char(e.inicio, 'YYYY-MM-DD'),
                    'fim', to_char(e.fim, 'YYYY-MM-DD'), 'local', e.local) as evento,
  case when c.id is null then null else json_build_object('em', to_char(c.feito_em at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'portao', c.portao) end as checkin
  from ingresso i join evento e on e.id = i.evento_id join tipo_ingresso t on t.id = i.tipo_ingresso_id
  join pessoa p on p.id = i.pessoa_id
  left join checkin_primeiro c on c.ingresso_id = i.id`;

const ingressoDoPedido = async (executor: Executor, pedidoId: string): Promise<IngressoSalvo | null> =>
  (await executor.consultar<IngressoSalvo>(`${SELECT_INGRESSO} where i.pedido_id = $1 and i.cancelado_em is null`, [pedidoId]))[0] ?? null;

export function repositorioInscricao(banco: Banco): RepositorioInscricao {
  return {
    eventos(f) {
      // A busca procura no nome, no local e nos termos, sem acento e sem caixa (ADR 0042).
      return banco.transacao({}, (executor) =>
        executor.consultar<ResumoEvento>(
          `select ${CAMPOS_EVENTO} from evento e
           where e.publicado and not e.demonstracao
             and ($1::text is null or $1 = any (e.recursos_oferecidos))
             and ($2::text is null or e.tipo = $2)
             and ($3::text is null or sem_acento(e.nome || ' ' || e.local || ' ' || array_to_string(e.termos, ' '))
                                      like '%' || sem_acento($3) || '%')
           order by e.fim < current_date, e.inicio, e.nome`, [f.recurso, f.tipo, f.busca?.replace(/[%_\\]/g, '') ?? null]));
    },
    async evento(slug, pessoaId) {
      return banco.transacao(pessoaId ? { pessoaId } : {}, async (executor) => {
        const [e] = await executor.consultar<Omit<DetalheEvento, 'tipos' | 'destaques' | 'organizacao' | 'mesa'>>(
          `select ${CAMPOS_EVENTO}, e.descricao, e.fuso from evento e where e.slug = $1`, [slug]);
        if (!e) return null;
        const tipos = await executor.consultar<DetalheEvento['tipos'][number]>(
          `select id, nome, descricao, preco_centavos as "precoCentavos", ocupadas >= vagas as esgotado, modalidade,
                  case when publico_ve_saldo then vagas - ocupadas end as "vagasRestantes"
           from tipo_ingresso where evento_id = $1 order by ordem, nome`, [e.id]);
        const destaques = await executor.consultar<DetalheEvento['destaques'][number]>(
          'select titulo, inicio from atividade where evento_id = $1 and publicada order by inicio, titulo limit 4', [e.id]);
        const [org] = await executor.consultar<{ nome: string | null }>('select organizacao_do_evento($1) as nome', [e.id]);
        const mesa = await executor.consultar<DetalheEvento['mesa'][number]>('select nome, cargo from mesa_organizadora($1)', [e.id]);
        return { ...e, tipos, destaques, organizacao: org?.nome ?? null, mesa };
      });
    },
    async pedidoPorChave(pessoaId, chave) {
      const [p] = await banco.transacao({ pessoaId }, (executor) =>
        executor.consultar<Pedido>(`select ${CAMPOS_PEDIDO} from pedido where pessoa_id = $1 and chave_idempotencia = $2`, [pessoaId, chave]));
      return p ?? null;
    },
    async temIngresso(pessoaId, eventoId) {
      const [l] = await banco.transacao({ pessoaId }, (executor) =>
        executor.consultar('select 1 from ingresso where pessoa_id = $1 and evento_id = $2 and cancelado_em is null', [pessoaId, eventoId]));
      return Boolean(l);
    },
    reservar(pessoaId, r) {
      return banco.transacao({ pessoaId, eventoId: r.eventoId }, async (executor) => {
        const [{ reservou } = { reservou: false }] = await executor.consultar<{ reservou: boolean }>('select reservar_vaga($1) as reservou', [r.tipoIngressoId]);
        if (!reservou) return 'esgotado' as const;
        const [p] = await executor.consultar<Pedido>(
          `insert into pedido (pessoa_id, evento_id, tipo_ingresso_id, valor_centavos, metodo, chave_idempotencia, cartao_final)
           values ($1, $2, $3, $4, $5, $6, $7) returning ${CAMPOS_PEDIDO}`,
          [pessoaId, r.eventoId, r.tipoIngressoId, r.valorCentavos, r.metodo, r.chave, r.cartaoFinal]);
        if (r.recursos.length) {
          await executor.consultar(
            `insert into pedido_acessibilidade (pessoa_id, evento_id, recursos, apagar_apos) values ($1, $2, $3, $4)
             on conflict (pessoa_id, evento_id) do update set recursos = excluded.recursos, apagar_apos = excluded.apagar_apos`,
            [pessoaId, r.eventoId, r.recursos, r.apagarAcessibilidadeApos]);
        }
        if (r.motivoMeia) {
          // Quem já declarou neste evento mantém a declaração (ela pode até já ter sido conferida).
          await executor.consultar(
            'insert into elegibilidade_meia (evento_id, pessoa_id, motivo) values ($1, $2, $3) on conflict (evento_id, pessoa_id) do nothing',
            [r.eventoId, pessoaId, r.motivoMeia]);
        }
        if (!p) throw new Error('Pedido não criado.');
        return p;
      });
    },
    concluir(pessoaId, pedidoId, status, referencia) {
      return banco.transacao({ pessoaId }, async (executor) => {
        const [p] = await executor.consultar<{ evento_id: string; tipo_ingresso_id: string }>(
          `update pedido set status = $2, referencia_provedor = $3, atualizado_em = now()
           where id = $1 and status = 'pendente' returning evento_id, tipo_ingresso_id`, [pedidoId, status, referencia]);
        if (!p) return status === 'aprovado' ? ingressoDoPedido(executor, pedidoId) : null;
        if (status === 'recusado') {
          await executor.consultar('select liberar_vaga($1)', [pedidoId]);
          return null;
        }
        await executor.consultar('insert into ingresso (pedido_id, pessoa_id, evento_id, tipo_ingresso_id) values ($1, $2, $3, $4)',
          [pedidoId, pessoaId, p.evento_id, p.tipo_ingresso_id]);
        return ingressoDoPedido(executor, pedidoId);
      });
    },
    ingressoDoPedido(pessoaId, pedidoId) {
      return banco.transacao({ pessoaId }, (executor) => ingressoDoPedido(executor, pedidoId));
    },
    ingressos(pessoaId) {
      return banco.transacao({ pessoaId }, (executor) =>
        executor.consultar<IngressoSalvo>(`${SELECT_INGRESSO} where i.pessoa_id = $1 and i.cancelado_em is null order by e.inicio`, [pessoaId]));
    },
  };
}
