/** Adaptador Postgres dos chamados: as funções da 0024 conferem quem pode. */
import type { Banco } from '../../../../shared/db/banco.ts';
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import { lerCom } from '../../../../shared/db/ler.ts';
import type { ChamadoDaEquipe, Mensagem, MeuChamado, RepositorioChamados } from '../../application/portas.ts';

type Linha<Tipo> = Tipo & Record<string, unknown>;

export function repositorioChamados(banco: Banco): RepositorioChamados {
  const ler = lerCom(banco);
  const gravar = async (pessoaId: string, sql: string, valores: unknown[]): Promise<void> => {
    await comErroDeBanco(() => ler(pessoaId, sql, valores));
  };
  return {
    eventoId: async (pessoaId, slug) => (await ler<{ id: string }>(pessoaId, 'select id from evento where slug = $1', [slug]))[0]?.id ?? null,
    meu: async (pessoaId, eventoId) => (await ler<Linha<MeuChamado>>(pessoaId, 'select id, lugar, situacao, quem_vai as "quemVai" from meu_chamado($1)', [eventoId]))[0] ?? null,
    lugares: async (pessoaId, eventoId) => (await ler<{ nome: string }>(pessoaId, 'select nome from lugares_do_evento($1)', [eventoId])).map((linha) => linha.nome),
    chamar: (pessoaId, eventoId, lugar, ajudas) => gravar(pessoaId, 'select chamar_equipe($1, $2, $3)', [eventoId, lugar, ajudas]),
    escrever: (pessoaId, eventoId, texto) => gravar(pessoaId, 'select escrever_para_equipe($1, $2)', [eventoId, texto]),
    encerrar: (pessoaId, eventoId) => gravar(pessoaId, 'select encerrar_meu_chamado($1)', [eventoId]),
    doEvento: (pessoaId, eventoId) => comErroDeBanco(() => ler<Linha<ChamadoDaEquipe>>(pessoaId,
      'select id, nome, lugar, ajudas, situacao, sou_eu as "souEu", quem_vai as "quemVai", desde, mensagem from chamados_do_evento($1)', [eventoId])),
    // A RLS devolve nada para quem não é dono do chamado nem da equipe.
    mensagens: (pessoaId, chamadoId) => ler<Linha<Mensagem>>(pessoaId,
      'select id, da_equipe as "daEquipe", texto, criada_em as "criadaEm" from chamado_mensagem where chamado_id = $1 order by criada_em limit 300', [chamadoId]),
    atender: (pessoaId, chamadoId, situacao) => gravar(pessoaId, 'select atender_chamado($1, $2)', [chamadoId, situacao]),
    responder: (pessoaId, chamadoId, texto) => gravar(pessoaId, 'select responder_chamado($1, $2)', [chamadoId, texto]),
  };
}
