/** Salvos, espera, denúncia e opinião no Postgres; a RLS e as funções da 0019 decidem. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { RepositorioParticipacao } from '../../application/participacao.ts';

type Parte = Pick<RepositorioParticipacao,
  'eventoId' | 'salvos' | 'salvar' | 'esquecer' | 'entrarNaEspera' | 'sairDaEspera' | 'denunciar' | 'opinar'>;

export const repositorioDeEventosDaPessoa = (ler: Ler): Parte => {
  const gravar = async (pessoaId: string, sql: string, valores: unknown[]): Promise<void> => {
    await comErroDeBanco(() => ler(pessoaId, sql, valores));
  };
  return {
    async eventoId(pessoaId, slug) {
      const [linha] = await ler<{ id: string }>(pessoaId, 'select id from evento where slug = $1', [slug]);
      return linha?.id ?? null;
    },
    async salvos(pessoaId) {
      const linhas = await ler<{ slug: string }>(pessoaId,
        'select e.slug from evento_salvo s join evento e on e.id = s.evento_id where s.pessoa_id = $1 order by s.criado_em desc', [pessoaId]);
      return linhas.map((linha) => linha.slug);
    },
    salvar: (pessoaId, eventoId) => gravar(pessoaId, 'insert into evento_salvo (pessoa_id, evento_id) values ($1, $2) on conflict do nothing', [pessoaId, eventoId]),
    esquecer: (pessoaId, eventoId) => gravar(pessoaId, 'delete from evento_salvo where pessoa_id = $1 and evento_id = $2', [pessoaId, eventoId]),
    entrarNaEspera: (pessoaId, eventoId) => gravar(pessoaId, 'select entrar_na_espera($1)', [eventoId]),
    sairDaEspera: (pessoaId, eventoId) => gravar(pessoaId, 'select sair_da_espera($1)', [eventoId]),
    denunciar: (pessoaId, eventoId, valores) => gravar(pessoaId,
      'insert into denuncia (evento_id, pessoa_id, motivo, detalhe) values ($1, $2, $3, $4)', [eventoId, pessoaId, valores['motivo'], valores['detalhe'] ?? null]),
    opinar: (pessoaId, eventoId, valores) => gravar(pessoaId,
      `insert into opiniao (pessoa_id, evento_id, nota, texto) values ($1, $2, $3, $4)
       on conflict (pessoa_id, evento_id) do update set nota = excluded.nota, texto = excluded.texto`,
      [pessoaId, eventoId, valores['nota'], valores['texto'] ?? null]),
  };
};
