/** As consultas maiores da programação: o evento, a versão da agenda (para o ETag) e a agenda com salas e palestrantes. */

export const SQL_EVENTO = `select id, slug, nome, to_char(inicio, 'YYYY-MM-DD') as inicio, to_char(fim, 'YYYY-MM-DD') as fim, local, fuso
           from evento where slug = $1`;

export const SQL_VERSAO = `select md5(coalesce(string_agg(id::text || ':' || extract(epoch from atualizada_em)::text, ',' order by id), '')
                  || (select coalesce(string_agg(s.id::text || s.nome || coalesce(s.local, '') || coalesce(s.acessibilidade, ''), ',' order by s.id), '') from sala s where s.evento_id = $1)
                  || (select coalesce(string_agg(p.id::text || p.nome || coalesce(p.cargo, ''), ',' order by p.id), '') from palestrante p where p.evento_id = $1)
                  || (select count(*)::text from atividade_palestrante ap join atividade a on a.id = ap.atividade_id where a.evento_id = $1)
                 ) as versao
           from atividade where evento_id = $1`;

export const SQL_AGENDA = `select a.id, a.titulo, a.resumo, a.inicio, a.fim, a.recursos,
                  case when s.id is null then null
                       else json_build_object('nome', s.nome, 'local', coalesce(s.local, ''), 'acessibilidade', s.acessibilidade) end as sala,
                  coalesce((select json_agg(json_build_object('nome', p.nome, 'cargo', p.cargo) order by ap.ordem, p.nome)
                            from atividade_palestrante ap join palestrante p on p.id = ap.palestrante_id
                            where ap.atividade_id = a.id), '[]'::json) as palestrantes
           from atividade a left join sala s on s.id = a.sala_id
           where a.evento_id = $1
           order by a.inicio, a.titulo`;
