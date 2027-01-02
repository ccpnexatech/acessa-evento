/** Leituras da vitrine e da página do evento. */
import type { Executor } from '../../../../shared/db/banco.ts';
import type { DetalheEvento, FiltrosEventos, ResumoEvento } from '../../domain/inscricao.ts';
import { CAMPOS_EVENTO } from './consultas.ts';

/** A busca procura no nome, no local e nos termos, sem acento e sem caixa (ADR 0042). */
export const eventosDaVitrine = (executor: Executor, filtros: FiltrosEventos): Promise<ResumoEvento[]> =>
  executor.consultar<ResumoEvento>(
    `select ${CAMPOS_EVENTO} from evento e
     where e.publicado and not e.demonstracao and e.situacao <> 'cancelado'
       and ($1::text is null or $1 = any (e.recursos_oferecidos))
       and ($2::text is null or e.tipo = $2)
       and ($3::text is null or sem_acento(e.nome || ' ' || e.local || ' ' || array_to_string(e.termos, ' '))
                                like '%' || sem_acento($3) || '%')
     order by e.fim < current_date, e.inicio, e.nome`, [filtros.recurso, filtros.tipo, filtros.busca?.replace(/[%_\\]/g, '') ?? null]);

/** Patrocinadores, percursos e retirada do kit: só aparecem quando o organizador preencheu. */
async function pecasDoEvento(executor: Executor, eventoId: string): Promise<Pick<DetalheEvento, 'patrocinadores' | 'percursos' | 'retiradas' | 'expositores'>> {
  const patrocinadores = await executor.consultar<NonNullable<DetalheEvento['patrocinadores']>[number]>(
    `select nome, nivel, site from patrocinador p where evento_id = $1 and not exists (select 1 from evento e where e.id = p.evento_id and 'patrocinadores.0=nao' = any (e.ajustes)) order by nivel desc, nome`, [eventoId]);
  const percursos = await executor.consultar<NonNullable<DetalheEvento['percursos']>[number]>(
    'select nome, largada, chegada, caminho from percurso where evento_id = $1 order by nome', [eventoId]);
  const retiradas = await executor.consultar<NonNullable<DetalheEvento['retiradas']>[number]>(
    'select lugar, quando, sem_degraus as "semDegraus" from retirada_kit where evento_id = $1 order by lugar', [eventoId]);
  const expositores = await executor.consultar<NonNullable<DetalheEvento['expositores']>[number]>('select nome, estande from expositores_do_evento($1)', [eventoId]);
  return { patrocinadores, percursos, retiradas, expositores };
}

export async function detalheDoEvento(executor: Executor, slug: string): Promise<DetalheEvento | null> {
  const [evento] = await executor.consultar<Omit<DetalheEvento, 'patrocinadores' | 'percursos' | 'retiradas' | 'expositores' | 'tipos' | 'destaques' | 'organizacao' | 'mesa'>>(
    `select ${CAMPOS_EVENTO}, e.fuso, e.endereco, e.portao,
            json_build_object('libras', e.detalhe_libras, 'legenda', e.detalhe_legenda, 'audiodescricao', e.detalhe_audiodescricao, 'acesso_sem_degraus', e.detalhe_degraus) as detalhes, e.situacao_motivo as "situacaoMotivo",
            e.idade_minima as "idadeMinima", e.menor_com_responsavel as "menorComResponsavel" from evento e where e.slug = $1`, [slug]);
  if (!evento) return null;
  const tipos = await executor.consultar<DetalheEvento['tipos'][number]>(
    `select id, nome, descricao, preco_centavos as "precoCentavos", ocupadas >= vagas as esgotado, modalidade,
            case when publico_ve_saldo then vagas - ocupadas end as "vagasRestantes"
     from tipo_ingresso where evento_id = $1 order by ordem, nome`, [evento.id]);
  const destaques = await executor.consultar<DetalheEvento['destaques'][number]>(
    `select a.titulo, a.inicio, s.nome as sala from atividade a left join sala s on s.id = a.sala_id
     where a.evento_id = $1 and a.publicada order by a.fim < now(), a.inicio, a.titulo limit 4`, [evento.id]);
  const [organizacao] = await executor.consultar<{ nome: string | null }>('select organizacao_do_evento($1) as nome', [evento.id]);
  const mesa = await executor.consultar<DetalheEvento['mesa'][number]>('select nome, cargo from mesa_organizadora($1)', [evento.id]);
  const pecas = await pecasDoEvento(executor, evento.id);
  return { ...evento, ...pecas, tipos, destaques, organizacao: organizacao?.nome ?? null, mesa };
}
