/** Colunas e mensagens que as operações da organização repetem. */
import type { Tema } from '../../domain/organizacao.ts';

export const MENSAGENS = {
  evento_slug_key: 'Endereço do evento: já está em uso. Escolha outro.',
  organizacao_cnpj_key: 'CNPJ: já existe uma organização com esse CNPJ.',
} as const;

export const RESUMO = `e.id, e.slug, e.nome, to_char(e.inicio, 'YYYY-MM-DD') as inicio, to_char(e.fim, 'YYYY-MM-DD') as fim,
  e.publicado, e.demonstracao, e.organizacao_id as "organizacaoId", meus_papeis(e.id) as papeis`;

export const COLUNAS_EVENTO: Readonly<Record<string, string>> = {
  nome: 'nome', inicio: 'inicio', fim: 'fim', local: 'local', localId: 'local_id', descricao: 'descricao',
  inscricoesAbertas: 'inscricoes_abertas', recursosOferecidos: 'recursos_oferecidos', publicado: 'publicado',
  feiraM2PorCredencial: 'feira_m2_por_credencial', slug: 'slug', demonstracao: 'demonstracao',
  tipo: 'tipo', termos: 'termos', capaUrl: 'capa_url', capaDescricao: 'capa_descricao',
};

/** O tema como o banco guarda, em snake_case. */
export const temaEmJson = (tema: Tema): string => JSON.stringify({
  cor_primaria: tema.corPrimaria, cor_destaque: tema.corDestaque, fonte: tema.fonte, arredondamento: tema.arredondamento,
  ...(tema.logoUrl ? { logo_url: tema.logoUrl, logo_descricao: tema.logoDescricao } : {}),
});
