/** Colunas e mensagens que as operações da organização repetem. */
import type { Tema } from '../../domain/organizacao.ts';

export const MENSAGENS = {
  evento_slug_key: 'Endereço do evento: já está em uso. Escolha outro.',
  organizacao_cnpj_key: 'CNPJ: já existe uma organização com esse CNPJ.',
} as const;

export const RESUMO = `e.id, e.slug, e.nome, to_char(e.inicio, 'YYYY-MM-DD') as inicio, to_char(e.fim, 'YYYY-MM-DD') as fim,
  e.publicado, e.sem_dia as "semDia", e.sem_lugar as "semLugar", to_char(e.abre, 'HH24:MI') as abre, to_char(e.fecha, 'HH24:MI') as fecha, e.local, e.demonstracao, e.tipo, e.arte, e.situacao, e.conferencia_pedida_em is not null and e.conferido_em is null as "emConferencia",
  (select count(*)::int from ingresso i where i.evento_id = e.id and i.cancelado_em is null) as confirmados,
  (select coalesce(sum(t.vagas), 0)::int from tipo_ingresso t where t.evento_id = e.id) as vagas, e.organizacao_id as "organizacaoId", meus_papeis(e.id) as papeis`;

export const COLUNAS_EVENTO: Readonly<Record<string, string>> = {
  nome: 'nome', inicio: 'inicio', fim: 'fim', local: 'local', localId: 'local_id', descricao: 'descricao',
  inscricoesAbertas: 'inscricoes_abertas', recursosOferecidos: 'recursos_oferecidos', publicado: 'publicado',
  feiraM2PorCredencial: 'feira_m2_por_credencial', slug: 'slug', demonstracao: 'demonstracao',
  tipo: 'tipo', termos: 'termos', capaUrl: 'capa_url', capaDescricao: 'capa_descricao',
  arte: 'arte', idadeMinima: 'idade_minima', menorComResponsavel: 'menor_com_responsavel', horasCertificado: 'horas_certificado',
  abre: 'abre', fecha: 'fecha', endereco: 'endereco', portao: 'portao',
  semDia: 'sem_dia', semLugar: 'sem_lugar', transmissao: 'transmissao', pecas: 'pecas', ajustes: 'ajustes',
  detalheLibras: 'detalhe_libras', detalheLegenda: 'detalhe_legenda', detalheAudiodescricao: 'detalhe_audiodescricao', detalheDegraus: 'detalhe_degraus',
};

/** O tema como o banco guarda, em snake_case. */
export const temaEmJson = (tema: Tema): string => JSON.stringify({
  cor_primaria: tema.corPrimaria, cor_destaque: tema.corDestaque, fonte: tema.fonte, arredondamento: tema.arredondamento,
  ...(tema.logoUrl ? { logo_url: tema.logoUrl, logo_descricao: tema.logoDescricao } : {}),
});
