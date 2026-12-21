/** Consultas, colunas e mensagens que as operações da feira repetem. */
import { comErroDeBanco } from '../../../../shared/db/erro-banco.ts';
import type { Ler } from '../../../../shared/db/ler.ts';
import type { Participacao } from '../../application/feira.ts';

export const MENSAGENS = {
  perfil_expositor_check: 'Descrição do logo: descreva o logo para quem usa leitor de tela.',
  contrato_check: 'Contratado: escolha um parceiro ou um palestrante.',
} as const;

export const PARTICIPACAO = `
  select pe.id, coalesce(pa.nome_fantasia, pa.razao_social) as parceiro, pe.categoria::text as categoria, pe.situacao,
         (select m.papel from membro_parceiro m where m.parceiro_evento_id = pe.id and m.pessoa_id = $1) as papel,
         e.id as evento_id, e.slug, e.nome as evento_nome, e.organizacao_id, coalesce(o.nome, e.nome) as organizacao
  from parceiro_evento pe
  join parceiro pa on pa.id = pe.parceiro_id
  join evento e on e.id = pe.evento_id
  left join organizacao o on o.id = e.organizacao_id`;

export interface LinhaParticipacao {
  id: string; parceiro: string; categoria: string; situacao: string; papel: string | null;
  evento_id: string; slug: string; evento_nome: string; organizacao_id: string; organizacao: string;
}
export const paraParticipacao = (linha: LinhaParticipacao): Participacao => ({
  id: linha.id, parceiro: linha.parceiro, categoria: linha.categoria, situacao: linha.situacao, papel: linha.papel,
  evento: { id: linha.evento_id, slug: linha.slug, nome: linha.evento_nome, organizacaoId: linha.organizacao_id, organizacao: linha.organizacao },
});

export const CONTRATO = `c.id, c.situacao, c.via, c.valor_centavos as "valorCentavos", c.corpo, c.criado_em as "criadoEm", c.enviado_em as "enviadoEm",
  c.assinado_em as "assinadoEm", c.referencia_externa as "referenciaExterna", c.parceiro_evento_id as "parceiroEventoId", c.palestrante_id as "palestranteId"`;

/** Função do banco que responde `ok`: verdadeiro quando a regra deixou fazer. */
export type Confirma = (pessoaId: string, sql: string, valores: unknown[]) => Promise<boolean>;

export const confirmaCom = (ler: Ler): Confirma => (pessoaId, sql, valores) => comErroDeBanco(async () => {
  const [linha] = await ler<{ ok: boolean }>(pessoaId, sql, valores);
  return Boolean(linha?.ok);
});
