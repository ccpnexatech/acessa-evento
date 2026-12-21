/** Leituras da vitrine e da página do evento. */
import type { Executor } from '../../../../shared/db/banco.ts';
import type { DetalheEvento, FiltrosEventos, ResumoEvento } from '../../domain/inscricao.ts';
import { CAMPOS_EVENTO } from './consultas.ts';

/** A busca procura no nome, no local e nos termos, sem acento e sem caixa (ADR 0042). */
export const eventosDaVitrine = (executor: Executor, filtros: FiltrosEventos): Promise<ResumoEvento[]> =>
  executor.consultar<ResumoEvento>(
    `select ${CAMPOS_EVENTO} from evento e
     where e.publicado and not e.demonstracao
       and ($1::text is null or $1 = any (e.recursos_oferecidos))
       and ($2::text is null or e.tipo = $2)
       and ($3::text is null or sem_acento(e.nome || ' ' || e.local || ' ' || array_to_string(e.termos, ' '))
                                like '%' || sem_acento($3) || '%')
     order by e.fim < current_date, e.inicio, e.nome`, [filtros.recurso, filtros.tipo, filtros.busca?.replace(/[%_\\]/g, '') ?? null]);

export async function detalheDoEvento(executor: Executor, slug: string): Promise<DetalheEvento | null> {
  const [evento] = await executor.consultar<Omit<DetalheEvento, 'tipos' | 'destaques' | 'organizacao' | 'mesa'>>(
    `select ${CAMPOS_EVENTO}, e.descricao, e.fuso from evento e where e.slug = $1`, [slug]);
  if (!evento) return null;
  const tipos = await executor.consultar<DetalheEvento['tipos'][number]>(
    `select id, nome, descricao, preco_centavos as "precoCentavos", ocupadas >= vagas as esgotado, modalidade,
            case when publico_ve_saldo then vagas - ocupadas end as "vagasRestantes"
     from tipo_ingresso where evento_id = $1 order by ordem, nome`, [evento.id]);
  const destaques = await executor.consultar<DetalheEvento['destaques'][number]>(
    'select titulo, inicio from atividade where evento_id = $1 and publicada order by inicio, titulo limit 4', [evento.id]);
  const [organizacao] = await executor.consultar<{ nome: string | null }>('select organizacao_do_evento($1) as nome', [evento.id]);
  const mesa = await executor.consultar<DetalheEvento['mesa'][number]>('select nome, cargo from mesa_organizadora($1)', [evento.id]);
  return { ...evento, tipos, destaques, organizacao: organizacao?.nome ?? null, mesa };
}
