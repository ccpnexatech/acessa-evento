/** Gravação do lote de leituras e a situação de cada uma. */
import type { Banco } from '../../../../shared/db/banco.ts';
import type { Executor } from '../../../../shared/db/executor.ts';
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { RepositorioAcessos } from '../../application/acessos.ts';
import type { Leitura, SituacaoLeitura } from '../../domain/acessos.ts';
import { GRAVAR_LEITURA, SITUACAO_DAS_LEITURAS } from './sql-leituras.ts';

type Alvo = 'credencial' | 'ingresso' | 'ponto_leitura';

/** Ids que existem neste evento, entre os que vieram no lote. A tabela só vem do tipo `Alvo`. */
const doEvento = (executor: Executor, tabela: Alvo, eventoId: string, ids: string[]) =>
  executor.consultar<{ id: string; nome: string | null }>(`select id, ${tabela === 'ponto_leitura' ? 'nome' : 'null as nome'}
    from ${tabela} where evento_id = $1 and id = any ($2::uuid[])`, [eventoId, ids]);

async function gravar(executor: Executor, pessoaId: string, eventoId: string, leituras: readonly Leitura[]): Promise<string[]> {
  // Só o que é deste evento entra; o resto volta como "ignorada" em vez de derrubar o lote.
  const ids = (campo: 'credencialId' | 'ingressoId' | 'pontoId') => leituras.flatMap((leitura) => leitura[campo] ?? []);
  const credenciais = new Set((await doEvento(executor, 'credencial', eventoId, ids('credencialId'))).map((linha) => linha.id));
  const ingressos = new Set((await doEvento(executor, 'ingresso', eventoId, ids('ingressoId'))).map((linha) => linha.id));
  const pontos = new Map((await doEvento(executor, 'ponto_leitura', eventoId, ids('pontoId'))).map((linha) => [linha.id, linha.nome]));
  const novas: string[] = [];
  for (const leitura of leituras) {
    const alvoConhecido = leitura.credencialId ? credenciais.has(leitura.credencialId) : ingressos.has(leitura.ingressoId ?? '');
    const portao = leitura.pontoId ? pontos.get(leitura.pontoId) : leitura.portao;
    if (!alvoConhecido || !portao) continue;
    const { id, credencialId, ingressoId, pontoId, sentido, resultado, metodo, feitoEm } = leitura;
    const [inserida] = await executor.consultar<{ id: string }>(GRAVAR_LEITURA,
      [id, credencialId, ingressoId, eventoId, pessoaId, pontoId, portao, sentido, resultado, metodo, feitoEm]);
    if (inserida) novas.push(inserida.id);
  }
  return novas;
}

export const repositorioDeLeituras = (banco: Banco): Pick<RepositorioAcessos, 'registrar'> => ({
  registrar: (pessoaId, eventoId, leituras) => comErroDeBanco(() => banco.transacao({ pessoaId, eventoId }, async (executor) => {
    const novas = await gravar(executor, pessoaId, eventoId, leituras);
    const linhas = await executor.consultar<{ id: string; situacao: SituacaoLeitura }>(
      SITUACAO_DAS_LEITURAS, [eventoId, leituras.map((leitura) => leitura.id)]);
    return { novas, situacao: new Map(linhas.map((linha) => [linha.id, linha.situacao] as const)) };
  })),
});
