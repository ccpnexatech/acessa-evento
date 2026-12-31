/** Adaptador Postgres da condução: as funções da 0020 conferem o papel de quem pede. */
import type { Banco } from '../../../../shared/db/banco.ts';
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import { lerCom } from '../../../../shared/db/ler.ts';
import type { Abertura, NumerosDaSemana, PessoaDoEvento, RepositorioConducao } from '../../application/conducao.ts';

const PESSOAS = `select id, nome, tipo, valor_centavos as "valorCentavos", comprado_em as "compradoEm", entrou, devolvido
  from pessoas_do_evento($1, $2)`;

const SEMANA = `select
  (select json_agg(json_build_object('dia', dia, 'novos', novos) order by dia) from movimento_do_evento($1)) as dias,
  coalesce((select json_agg(json_build_object('recurso', recurso, 'quantidade', quantidade)) from recursos_pedidos($1)), '[]') as recursos,
  coalesce((select json_agg(json_build_object('nota', nota, 'texto', texto)) from opinioes_do_evento($1)), '[]') as opinioes`;

export function repositorioConducao(banco: Banco): RepositorioConducao {
  const ler = lerCom(banco);
  const pedir = <Linha extends Record<string, unknown>>(pessoaId: string, sql: string, valores: unknown[]): Promise<Linha[]> =>
    comErroDeBanco(() => ler<Linha>(pessoaId, sql, valores));
  return {
    async evento(pessoaId, slug) {
      const [linha] = await ler<{ id: string; nome: string; inicio: string; local: string }>(pessoaId,
        "select id, nome, to_char(inicio, 'YYYY-MM-DD') as inicio, local from evento where slug = $1", [slug]);
      return linha ?? null;
    },
    async abrir(pessoaId, eventoId) {
      const [linha] = await pedir<{ situacao: Abertura }>(pessoaId, 'select abrir_evento($1) as situacao', [eventoId]);
      return linha?.situacao ?? 'em_conferencia';
    },
    async adiar(pessoaId, eventoId, valores) {
      await pedir(pessoaId, 'select adiar_evento($1, $2, $3, $4)', [eventoId, valores['inicio'], valores['fim'], valores['motivo']]);
    },
    async cancelar(pessoaId, eventoId, motivo) {
      await pedir(pessoaId, 'select cancelar_evento($1, $2)', [eventoId, motivo]);
    },
    pessoas: (pessoaId, eventoId, procura) => pedir<PessoaDoEvento & Record<string, unknown>>(pessoaId, PESSOAS, [eventoId, procura]),
    async devolver(pessoaId, ingressoId) {
      const [linha] = await pedir<{ valor: number }>(pessoaId, 'select devolver_ingresso($1) as valor', [ingressoId]);
      return linha?.valor ?? 0;
    },
    async emails(pessoaId, eventoId, ingressoId) {
      const linhas = await pedir<{ email_cifrado: Uint8Array }>(pessoaId, 'select email_cifrado from emails_do_evento($1, $2)', [eventoId, ingressoId]);
      return linhas.map((linha) => linha.email_cifrado);
    },
    async semana(pessoaId, eventoId) {
      const [linha] = await pedir<NumerosDaSemana & Record<string, unknown>>(pessoaId, SEMANA, [eventoId]);
      return linha ?? { dias: [], recursos: [], opinioes: [] };
    },
  };
}
