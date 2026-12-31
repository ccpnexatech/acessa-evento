/** O ingresso da pessoa no evento: relação, desistência e certificado. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { Certificado, Relacao, RepositorioParticipacao } from '../../application/participacao.ts';

const RELACAO = `select
  exists (select 1 from evento_salvo s where s.evento_id = $1 and s.pessoa_id = app_pessoa_id()) as salvo,
  fui_ao_evento($1) as foi,
  (select json_build_object('nota', o.nota, 'texto', o.texto) from opiniao o where o.evento_id = $1 and o.pessoa_id = app_pessoa_id()) as opiniao,
  (select json_build_object('id', i.id, 'desistirAte', desistir_ate(i.id), 'valorCentavos', p.valor_centavos,
                            'certificado', exists (select 1 from certificado(i.id)))
     from ingresso i join pedido p on p.id = i.pedido_id
     where i.evento_id = $1 and i.pessoa_id = app_pessoa_id() and i.cancelado_em is null) as ingresso`;

export const repositorioDoIngresso = (ler: Ler): Pick<RepositorioParticipacao, 'relacao' | 'desistir' | 'certificado'> => ({
  async relacao(pessoaId, eventoId) {
    const [espera] = await ler<NonNullable<Relacao['espera']> & Record<string, unknown>>(pessoaId,
      'select posicao, chamada_ate as "chamadaAte", tipo_ingresso_id as "tipoIngressoId" from minha_espera($1)', [eventoId]);
    const [linha] = await ler<Omit<Relacao, 'espera'> & Record<string, unknown>>(pessoaId, RELACAO, [eventoId]);
    return { salvo: linha?.salvo ?? false, foi: linha?.foi ?? false, opiniao: linha?.opiniao ?? null, ingresso: linha?.ingresso ?? null, espera: espera ?? null };
  },
  async desistir(pessoaId, ingressoId) {
    const [linha] = await comErroDeBanco(() => ler<{ valor: number }>(pessoaId, 'select desistir_do_ingresso($1) as valor', [ingressoId]));
    return linha?.valor ?? 0;
  },
  async certificado(id) {
    const [linha] = await ler<Certificado & Record<string, unknown>>(null, 'select * from certificado($1)', [id]);
    return linha ?? null;
  },
});
