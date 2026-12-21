/** O que a própria pessoa vê: avisos do evento e as credenciais dela. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { AvisoRecebido, MinhaCredencial, RepositorioAcessos } from '../../application/acessos.ts';
import type { Ler } from '../../../../shared/db/ler.ts';

export const repositorioDoParticipante = (banco: Banco, ler: Ler): Pick<RepositorioAcessos, 'avisos' | 'minhas'> => ({
  avisos: (pessoaId, slug) => banco.transacao({ pessoaId }, async (executor) => {
    const [evento] = await executor.consultar<{ id: string }>('select id from evento where slug = $1', [slug]);
    if (!evento) return null;
    return executor.consultar<AvisoRecebido & Record<string, unknown>>(
      `select id, titulo, corpo, urgente, publicar_em as "publicadoEm" from aviso
       where evento_id = $1 and publicar_em <= now() order by urgente desc, publicar_em desc limit 50`, [evento.id]);
  }),
  async minhas(pessoaId) {
    const linhas = await ler<{ id: string; ingresso_id: string | null; categoria: string; revogada: boolean; evento_id: string; slug: string; nome: string; inicio: string; fim: string; local: string; parceiro: string | null }>(
      pessoaId,
      `select c.id, c.ingresso_id, c.categoria::text as categoria, c.revogada_em is not null as revogada, e.id as evento_id, e.slug, e.nome,
              to_char(e.inicio, 'YYYY-MM-DD') as inicio, to_char(e.fim, 'YYYY-MM-DD') as fim, e.local,
              (select coalesce(pa.nome_fantasia, pa.razao_social) from parceiro_evento pe join parceiro pa on pa.id = pe.parceiro_id where pe.id = c.parceiro_evento_id) as parceiro
       from credencial c join evento e on e.id = c.evento_id
       where c.pessoa_id = $1 order by e.inicio desc, c.emitida_em`, [pessoaId]);
    return linhas.map((linha): MinhaCredencial => ({
      id: linha.id, ingressoId: linha.ingresso_id, categoria: linha.categoria as MinhaCredencial['categoria'], revogada: linha.revogada,
      evento: { id: linha.evento_id, slug: linha.slug, nome: linha.nome, inicio: linha.inicio, fim: linha.fim, local: linha.local }, parceiro: linha.parceiro,
    }));
  },
});
