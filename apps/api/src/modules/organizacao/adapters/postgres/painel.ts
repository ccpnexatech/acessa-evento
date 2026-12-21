/** O que a pessoa organiza e os convites dela, e a criação da organização. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { ConvitePendente, EventoResumo, OrganizacaoResumo, RepositorioOrganizacao } from '../../application/organizacao.ts';
import { MENSAGENS, RESUMO } from './sql.ts';

export const repositorioDoPainel = (ler: Ler): Pick<RepositorioOrganizacao, 'organizacoes' | 'eventos' | 'convitesPendentes' | 'criarOrganizacao' | 'organizacao'> => ({
  organizacoes: (pessoaId) => ler<OrganizacaoResumo & Record<string, unknown>>(pessoaId,
    `select o.id, o.nome, array_agg(m.papel order by m.papel) as papeis
     from organizacao o join organizacao_membro m on m.organizacao_id = o.id and m.pessoa_id = $1
     group by o.id order by o.nome`, [pessoaId]),
  eventos: (pessoaId) => ler<EventoResumo & Record<string, unknown>>(pessoaId,
    `select ${RESUMO} from evento e where cardinality(meus_papeis(e.id)) > 0 order by e.inicio desc, e.nome`),
  convitesPendentes: (pessoaId) => ler<ConvitePendente & Record<string, unknown>>(pessoaId,
    'select id, organizacao, evento, parceiro, papeis, expira_em as "expiraEm" from meus_convites()'),
  criarOrganizacao: (pessoaId, valores) => comErroDeBanco(async () => {
    const [linha] = await ler<{ id: string }>(pessoaId, 'select criar_organizacao($1, $2) as id', [valores['nome'], valores['cnpj'] ?? null]);
    return linha?.id ?? '';
  }, MENSAGENS),
  async organizacao(pessoaId, id) {
    const [linha] = await ler<{ id: string; nome: string }>(pessoaId, 'select id, nome from organizacao where id = $1', [id]);
    return linha ?? null;
  },
});
