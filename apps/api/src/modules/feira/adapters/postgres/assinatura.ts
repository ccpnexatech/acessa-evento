/** O caminho do contrato depois do rascunho, e os contratos de quem é contratado. */
import type { Ler } from '../../../../shared/db/ler.ts';
import type { RepositorioFeira } from '../../application/feira.ts';
import { CONTRATO } from './sql.ts';
import type { Confirma } from './sql.ts';

export const repositorioDeAssinatura = (ler: Ler, confirma: Confirma): Pick<RepositorioFeira, 'enviarContrato' | 'cancelarContrato' | 'assinarContrato' | 'meusContratos'> => ({
  enviarContrato: (pessoaId, id) => confirma(pessoaId, 'select enviar_contrato($1) as ok', [id]),
  cancelarContrato: (pessoaId, id) => confirma(pessoaId, 'select cancelar_contrato($1) as ok', [id]),
  assinarContrato: (pessoaId, id, referencia) => confirma(pessoaId, 'select assinar_contrato($1, $2) as ok', [id, referencia]),
  meusContratos: (pessoaId) => ler(pessoaId,
    `select ${CONTRATO}, e.nome as evento, e.slug
     from contrato c join evento e on e.id = c.evento_id
     where c.situacao <> 'rascunho' and (
       (c.parceiro_evento_id is not null and e_do_parceiro(c.parceiro_evento_id, array['responsavel']))
       or exists (select 1 from palestrante p where participacao.id = c.palestrante_id and p.pessoa_id = $1))
     order by c.enviado_em desc`, [pessoaId]),
});
