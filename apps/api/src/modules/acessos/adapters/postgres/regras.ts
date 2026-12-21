/** Evento da equipe, regras de zona e exceções pessoais. */
import type { Banco } from '../../../../shared/db/banco.ts';
import { ErroDominio } from '../../../../shared/dominio/erro.ts';
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { EventoAcessos, RepositorioAcessos } from '../../application/acessos.ts';
import type { Excecao, Regra } from '../../domain/acessos.ts';
import type { Ler } from '../../../../shared/db/ler.ts';

export const repositorioDeRegras = (banco: Banco, ler: Ler): Pick<RepositorioAcessos, 'evento' | 'regras' | 'definirRegras' | 'excecoes' | 'definirExcecao' | 'removerExcecao'> => ({
  async evento(pessoaId, slug) {
    const [linha] = await ler<EventoAcessos & Record<string, unknown>>(pessoaId,
      `select e.id, e.slug, e.nome, to_char(e.inicio, 'YYYY-MM-DD') as inicio, to_char(e.fim, 'YYYY-MM-DD') as fim,
              meus_papeis(e.id) as papeis from evento e where e.slug = $1`, [slug]);
    return linha ?? null;
  },
  regras: (pessoaId, eventoId) => ler<Regra & Record<string, unknown>>(pessoaId,
    'select zona_id as "zonaId", categoria::text as categoria, de, ate from regra_zona where evento_id = $1 order by zona_id, categoria', [eventoId]),
  definirRegras: (pessoaId, eventoId, zonaId, regras) => comErroDeBanco(() => banco.transacao({ pessoaId }, async (executor) => {
    const [zona] = await executor.consultar('select 1 as ok from zona where id = $1 and evento_id = $2', [zonaId, eventoId]);
    if (!zona) return false;
    // Apagar sem permissão não dá erro (a política só esconde as linhas): pergunta ao banco antes, para não responder "feito" sem ter feito.
    const [papel] = await executor.consultar<{ ok: boolean }>("select tem_papel($1, array['admin', 'operacao']) as ok", [eventoId]);
    if (!papel?.ok) throw new ErroDominio('sem_permissao', 'Só a administração e a operação do evento mudam as regras de acesso.');
    await executor.consultar('delete from regra_zona where zona_id = $1', [zonaId]);
    for (const regra of regras) {
      await executor.consultar('insert into regra_zona (zona_id, evento_id, categoria, de, ate) values ($1, $2, $3, $4, $5)', [zonaId, eventoId, regra.categoria, regra.de, regra.ate]);
    }
    return true;
  })),
  excecoes: (pessoaId, eventoId) => ler<Excecao & { motivo: string } & Record<string, unknown>>(pessoaId,
    'select credencial_id as "credencialId", zona_id as "zonaId", efeito, motivo from credencial_excecao where evento_id = $1 order by criado_em', [eventoId]),
  definirExcecao: (pessoaId, eventoId, credencialId, zonaId, efeito, motivo) => comErroDeBanco(() => banco.transacao({ pessoaId }, async (executor) => {
    await executor.consultar('delete from credencial_excecao where credencial_id = $1 and zona_id = $2', [credencialId, zonaId]);
    await executor.consultar(
      'insert into credencial_excecao (credencial_id, zona_id, evento_id, efeito, motivo, criado_por) values ($1, $2, $3, $4, $5, $6)',
      [credencialId, zonaId, eventoId, efeito, motivo, pessoaId]);
  })),
  removerExcecao: async (pessoaId, eventoId, credencialId, zonaId) => (await ler(pessoaId,
    'delete from credencial_excecao where credencial_id = $1 and zona_id = $2 and evento_id = $3 returning efeito', [credencialId, zonaId, eventoId])).length > 0,
});
