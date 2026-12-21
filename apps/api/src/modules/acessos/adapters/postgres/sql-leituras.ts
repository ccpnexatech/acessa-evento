/** SQL das leituras do portão: gravar sem duplicar e dizer se cada uma foi registrada ou repetida. */

/** Reenviar a fila não duplica: o id vem do aparelho. */
export const GRAVAR_LEITURA = `insert into checkin (id, credencial_id, ingresso_id, evento_id, equipe_id, ponto_leitura_id, portao, sentido, resultado, metodo, feito_em)
  values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) on conflict (id) do nothing returning id`;

/** Repetida: já havia entrada liberada, mais antiga, da mesma credencial no mesmo lugar (evento ou zona) em ponto de entrada única. */
export const SITUACAO_DAS_LEITURAS = `select c.id, case when c.resultado = 'liberado' and c.sentido = 'entrada' and coalesce(p.modo, 'entrada_unica') = 'entrada_unica'
         and exists (
           select 1 from checkin k left join ponto_leitura pk on pk.id = k.ponto_leitura_id
           where k.credencial_id = c.credencial_id and k.resultado = 'liberado' and k.sentido = 'entrada'
             and pk.zona_id is not distinct from p.zona_id and coalesce(pk.modo, 'entrada_unica') = 'entrada_unica'
             and (k.feito_em, k.id) < (c.feito_em, c.id))
       then 'repetida' else 'registrada' end as situacao
  from checkin c left join ponto_leitura p on p.id = c.ponto_leitura_id
  where c.evento_id = $1 and c.id = any ($2::uuid[])`;
