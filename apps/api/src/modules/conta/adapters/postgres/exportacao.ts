/** Tudo o que o sistema guarda da pessoa, para a exportação (LGPD). */
import type { Executor } from '../../../../shared/db/executor.ts';

export const dadosDaPessoa = async (executor: Executor, id: string): Promise<Record<string, unknown>> => ({
  consentimentos: await executor.consultar('select versao_termos as "versaoTermos", aceito_em as "aceitoEm" from consentimento where pessoa_id = $1 order by aceito_em', [id]),
  sessoes: await executor.consultar(
    'select criada_em as "criadaEm", ultimo_uso_em as "ultimoUsoEm", expira_em as "expiraEm", revogada_em as "revogadaEm" from sessao where pessoa_id = $1 order by criada_em', [id]),
  organizacao: await executor.consultar(
    'select e.nome as evento, m.papel, m.criado_em as "desde" from membro_organizacao m join evento e on e.id = m.evento_id where m.pessoa_id = $1', [id]),
  pedidos: await executor.consultar(
    `select e.nome as evento, t.nome as ingresso, p.valor_centavos as "valorCentavos", p.metodo, p.status,
            p.cartao_final as "cartaoFinal", p.criado_em as "criadoEm"
     from pedido p join evento e on e.id = p.evento_id join tipo_ingresso t on t.id = p.tipo_ingresso_id
     where p.pessoa_id = $1 order by p.criado_em`, [id]),
  ingressos: await executor.consultar(
    'select e.nome as evento, i.emitido_em as "emitidoEm", i.cancelado_em as "canceladoEm" from ingresso i join evento e on e.id = i.evento_id where i.pessoa_id = $1', [id]),
  acessibilidade: await executor.consultar(
    'select e.nome as evento, a.recursos, a.apagar_apos as "apagarApos" from pedido_acessibilidade a join evento e on e.id = a.evento_id where a.pessoa_id = $1', [id]),
  // Área do organizador (ADRs 0025 a 0028): o que passou a existir sobre a pessoa também sai na exportação.
  organizacoes: await executor.consultar(
    'select o.nome as organizacao, m.papel, m.criado_em as "desde" from organizacao_membro m join organizacao o on o.id = m.organizacao_id where m.pessoa_id = $1', [id]),
  credenciais: await executor.consultar(
    `select e.nome as evento, c.categoria::text as categoria, c.emitida_em as "emitidaEm", c.revogada_em as "revogadaEm", c.motivo
     from credencial c join evento e on e.id = c.evento_id where c.pessoa_id = $1 order by c.emitida_em`, [id]),
  meiaEntrada: await executor.consultar(
    `select e.nome as evento, m.motivo, m.declarada_em as "declaradaEm", m.resultado, m.apagar_apos as "apagarApos"
     from elegibilidade_meia m join evento e on e.id = m.evento_id where m.pessoa_id = $1`, [id]),
  parceiros: await executor.consultar(
    `select e.nome as evento, coalesce(pa.nome_fantasia, pa.razao_social) as parceiro, m.papel, m.criado_em as "desde"
     from membro_parceiro m join parceiro_evento pe on pe.id = m.parceiro_evento_id join parceiro pa on pa.id = pe.parceiro_id
     join evento e on e.id = m.evento_id where m.pessoa_id = $1`, [id]),
  favoritos: await executor.consultar(
    'select a.titulo from favorito f join atividade a on a.id = f.atividade_id where f.pessoa_id = $1', [id]),
  // Participação (ADR 0056).
  salvos: await executor.consultar('select e.nome as evento, s.criado_em as "salvoEm" from evento_salvo s join evento e on e.id = s.evento_id where s.pessoa_id = $1', [id]),
  listaDeEspera: await executor.consultar('select e.nome as evento, l.criada_em as "entrouEm", l.chamada_ate as "chamadaAte" from lista_espera l join evento e on e.id = l.evento_id where l.pessoa_id = $1', [id]),
  opinioes: await executor.consultar('select e.nome as evento, o.nota, o.texto, o.criada_em as "criadaEm" from opiniao o join evento e on e.id = o.evento_id where o.pessoa_id = $1', [id]),
  denuncias: await executor.consultar('select evento, motivo, detalhe, criada_em as "criadaEm" from minhas_denuncias()'),
  // Chamar a equipe (ADR 0061).
  chamados: await executor.consultar(
    `select e.nome as evento, c.lugar, c.ajudas, c.criado_em as "criadoEm", (select json_agg(m.texto order by m.criada_em) from chamado_mensagem m where m.chamado_id = c.id and not m.da_equipe) as mensagens
     from chamado c join evento e on e.id = c.evento_id where c.pessoa_id = $1`, [id]),
  avisosLidos: await executor.consultar('select a.titulo, l.lido_em as "lidoEm" from aviso_lido l join aviso a on a.id = l.aviso_id where l.pessoa_id = $1', [id]),
});
