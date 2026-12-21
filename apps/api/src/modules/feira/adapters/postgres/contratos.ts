/** Contratos: listar, criar (de um modelo ou do texto) e alterar. */
import type { Banco } from '../../../../shared/db/banco.ts';
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { RepositorioFeira } from '../../application/feira.ts';
import { CONTRATO, MENSAGENS } from './sql.ts';

export const repositorioDeContratos = (banco: Banco, ler: Ler): Pick<RepositorioFeira, 'contratos' | 'criarContrato' | 'alterarContrato'> => ({
  contratos: (pessoaId, eventoId) => ler(pessoaId,
    `select ${CONTRATO}, coalesce(
              (select coalesce(pa.nome_fantasia, pa.razao_social) from parceiro_evento pe join parceiro pa on pa.id = pe.parceiro_id where pe.id = c.parceiro_evento_id),
              (select p.nome from palestrante p where participacao.id = c.palestrante_id)) as contratado
     from contrato c where c.evento_id = $1 order by c.criado_em desc`, [eventoId]),
  criarContrato: (pessoaId, eventoId, contrato) => comErroDeBanco(() => banco.transacao({ pessoaId }, async (executor) => {
    let corpo = contrato.corpo;
    if (contrato.modeloContratoId) {
      const [modelo] = await executor.consultar<{ corpo: string }>(
        'select m.corpo from modelo_contrato m join evento e on e.organizacao_id = m.organizacao_id where m.id = $1 and e.id = $2', [contrato.modeloContratoId, eventoId]);
      if (!modelo) return 'modelo_inexistente' as const;
      corpo = modelo.corpo;
    }
    const [linha] = await executor.consultar<{ id: string }>(
      `insert into contrato (evento_id, parceiro_evento_id, palestrante_id, modelo_contrato_id, corpo, valor_centavos, via, criado_por)
       values ($1, $2, $3, $4, $5, $6, $7, $8) returning id`,
      [eventoId, contrato.parceiroEventoId, contrato.palestranteId, contrato.modeloContratoId, corpo, contrato.valorCentavos, contrato.via, pessoaId]);
    if (!linha) throw new Error('insert sem linha devolvida');
    return linha;
  }), MENSAGENS),
  alterarContrato: (pessoaId, eventoId, id, valores) => comErroDeBanco(async () => {
    const colunas: Record<string, string> = { corpo: 'corpo', valorCentavos: 'valor_centavos', via: 'via' };
    const campos = Object.keys(valores);
    return (await ler(pessoaId,
      `update contrato set ${campos.map((campo, indice) => `${colunas[campo]} = $${indice + 3}`).join(', ')} where id = $1 and evento_id = $2 returning id`,
      [id, eventoId, ...campos.map((campo) => valores[campo])])).length > 0;
  }),
});
