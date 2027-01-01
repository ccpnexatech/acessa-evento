/** Eventos da organização: criar, ler, prontidão, números e alterar. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { EventoDetalhe, ItemProntidao, RepositorioOrganizacao } from '../../application/organizacao.ts';
import { COLUNAS_EVENTO, MENSAGENS, RESUMO, temaEmJson } from './sql.ts';

export const repositorioDeEventos = (ler: Ler): Pick<RepositorioOrganizacao, 'criarEvento' | 'evento' | 'prontidao' | 'numeros' | 'alterarEvento'> => ({
  criarEvento: (pessoaId, organizacaoId, valores) => comErroDeBanco(async () => {
    const campos = Object.keys(valores);
    const [linha] = await ler<{ id: string; slug: string }>(pessoaId,
      `insert into evento (organizacao_id, ${campos.map((campo) => COLUNAS_EVENTO[campo]).join(', ')})
       values ($1, ${campos.map((_, indice) => `$${indice + 2}`).join(', ')}) returning id, slug`, [organizacaoId, ...campos.map((campo) => valores[campo])]);
    if (!linha) throw new Error('insert sem linha devolvida');
    return linha;
  }, MENSAGENS),
  async evento(pessoaId, slug) {
    const [linha] = await ler<EventoDetalhe & Record<string, unknown>>(pessoaId,
      `select ${RESUMO}, e.local, e.local_id as "localId", e.descricao, e.fuso, e.inscricoes_abertas as "inscricoesAbertas",
              e.recursos_oferecidos as "recursosOferecidos", e.tema, e.feira_m2_por_credencial as "feiraM2PorCredencial", e.termos, e.idade_minima as "idadeMinima", e.menor_com_responsavel as "menorComResponsavel", e.horas_certificado as "horasCertificado",
              to_char(e.abre, 'HH24:MI') as abre, to_char(e.fecha, 'HH24:MI') as fecha, e.endereco, e.portao,
              e.detalhe_libras as "detalheLibras", e.detalhe_legenda as "detalheLegenda", e.detalhe_audiodescricao as "detalheAudiodescricao", e.detalhe_degraus as "detalheDegraus",
              e.capa_url as "capaUrl", e.capa_descricao as "capaDescricao", o.nome as organizacao
       from evento e join organizacao o on o.id = e.organizacao_id where e.slug = $1`, [slug]);
    return linha ?? null;
  },
  prontidao: (pessoaId, eventoId) => ler<ItemProntidao & Record<string, unknown>>(pessoaId, 'select item, feito, quantidade from prontidao_do_evento($1)', [eventoId]),
  async numeros(pessoaId, eventoId) {
    const [linha] = await ler<Record<string, number>>(pessoaId,
      `select inscritos, credenciais, entradas, leituras_negadas as "leiturasNegadas", estandes, estandes_vendidos as "estandesVendidos",
              contratos_pendentes as "contratosPendentes", convites_pendentes as "convitesPendentes" from numeros_do_evento($1)`, [eventoId]);
    return linha ?? {};
  },
  alterarEvento: (pessoaId, eventoId, alteracoes, tema) => comErroDeBanco(async () => {
    const campos = Object.keys(alteracoes);
    const partes = campos.map((campo, indice) => `${COLUNAS_EVENTO[campo]} = $${indice + 2}`);
    const valores: unknown[] = [eventoId, ...campos.map((campo) => alteracoes[campo])];
    if (tema) {
      valores.push(temaEmJson(tema));
      partes.push(`tema = $${valores.length}::jsonb`);
    }
    return (await ler(pessoaId, `update evento set ${partes.join(', ')} where id = $1 returning id`, valores)).length > 0;
  }, MENSAGENS),
});
