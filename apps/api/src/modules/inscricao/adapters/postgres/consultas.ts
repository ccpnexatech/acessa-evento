/** Colunas e consultas que as operações da inscrição repetem. */
import type { Executor } from '../../../../shared/db/banco.ts';
import type { IngressoSalvo } from '../../domain/inscricao.ts';

export const CAMPOS_EVENTO = `e.id, e.slug, e.nome, to_char(e.inicio, 'YYYY-MM-DD') as inicio, to_char(e.fim, 'YYYY-MM-DD') as fim,
  e.local, e.recursos_oferecidos as "recursosOferecidos", e.inscricoes_abertas as "inscricoesAbertas", e.tipo, e.termos,
  e.capa_url as "capaUrl", e.capa_descricao as "capaDescricao"`;

export const CAMPOS_PEDIDO = `id, status, metodo, valor_centavos as "valorCentavos", tipo_ingresso_id as "tipoIngressoId", evento_id as "eventoId"`;

export const SELECT_INGRESSO = `select i.id, i.evento_id as "eventoId", t.nome as tipo, p.nome_cracha as nome, i.emitido_em as "emitidoEm",
  json_build_object('slug', e.slug, 'nome', e.nome, 'inicio', to_char(e.inicio, 'YYYY-MM-DD'),
                    'fim', to_char(e.fim, 'YYYY-MM-DD'), 'local', e.local) as evento,
  case when c.id is null then null else json_build_object('em', to_char(c.feito_em at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'portao', c.portao) end as checkin
  from ingresso i join evento e on e.id = i.evento_id join tipo_ingresso t on t.id = i.tipo_ingresso_id
  join pessoa p on p.id = i.pessoa_id
  left join checkin_primeiro c on c.ingresso_id = i.id`;

export const ingressoDoPedido = async (executor: Executor, pedidoId: string): Promise<IngressoSalvo | null> =>
  (await executor.consultar<IngressoSalvo>(`${SELECT_INGRESSO} where i.pedido_id = $1 and i.cancelado_em is null`, [pedidoId]))[0] ?? null;
