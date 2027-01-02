/** Adaptador Postgres da participação. */
import type { Banco } from '../../../../shared/db/banco.ts';
import { lerCom } from '../../../../shared/db/ler.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { AvisoMeu, ChamadaDaEspera, RepositorioParticipacao } from '../../application/participacao.ts';
import { repositorioDeEventosDaPessoa } from './eventos.ts';
import { repositorioDoIngresso } from './ingressos.ts';

const repositorioDeAvisos = (ler: Ler): Pick<RepositorioParticipacao, 'avisos' | 'marcarLidos' | 'chamadasAAvisar'> => ({
  // Só de eventos em que a pessoa tem credencial: a equipe vê os próprios avisos na área dela.
  avisos: (pessoaId) => ler<AvisoMeu & Record<string, unknown>>(pessoaId,
    `select a.id, a.titulo, a.corpo, a.urgente, a.publicar_em as "publicadoEm", l.aviso_id is not null as lido,
            json_build_object('slug', e.slug, 'nome', e.nome, 'arte', e.arte, 'tipo', e.tipo) as evento
     from aviso a join evento e on e.id = a.evento_id left join aviso_lido l on l.aviso_id = a.id and l.pessoa_id = $1
     where a.publicar_em <= now() and aviso_e_para_mim(a.evento_id, a.para) and exists (
       select 1 from credencial c where c.evento_id = a.evento_id and c.pessoa_id = $1 and c.revogada_em is null
         and (a.categorias is null or c.categoria = any (a.categorias)))
     order by a.publicar_em desc limit 100`, [pessoaId]),
  async marcarLidos(pessoaId, ids) {
    await ler(pessoaId, `insert into aviso_lido (pessoa_id, aviso_id)
      select $1, a.id from aviso a where a.id = any ($2::uuid[]) on conflict do nothing`, [pessoaId, ids]);
  },
  chamadasAAvisar: () => ler<ChamadaDaEspera & Record<string, unknown>>(null,
    'select email_cifrado as "emailCifrado", evento, chamada_ate as "chamadaAte" from chamadas_a_avisar()'),
});

export function repositorioParticipacao(banco: Banco): RepositorioParticipacao {
  const ler = lerCom(banco);
  return { ...repositorioDeEventosDaPessoa(ler), ...repositorioDoIngresso(ler), ...repositorioDeAvisos(ler) };
}
