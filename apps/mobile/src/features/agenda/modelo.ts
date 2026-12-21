/**
 * Tipos da agenda e o texto da faixa de conexão. Datas ficam em `tempo.ts`;
 * filtros e seções, em `filtros.ts`.
 */
export type Recurso = 'libras' | 'legenda' | 'audiodescricao';

export interface Atividade {
  readonly id: string;
  readonly titulo: string;
  readonly resumo: string | null;
  readonly inicio: string;
  readonly fim: string;
  readonly recursos: readonly Recurso[];
  readonly sala: { readonly nome: string; readonly local: string; readonly acessibilidade: string | null } | null;
  readonly palestrantes: readonly { readonly nome: string; readonly cargo: string | null }[];
}

export interface Evento {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly inicio: string;
  readonly fim: string;
  readonly local: string;
  readonly fuso: string;
}

export interface Agenda {
  readonly evento: Evento;
  readonly atividades: readonly Atividade[];
  readonly versao: string;
}

export const NOME_RECURSO: Readonly<Record<Recurso, string>> = {
  libras: 'Libras',
  legenda: 'Legenda',
  audiodescricao: 'Audiodescrição',
};

/** Estado da cópia local da agenda frente ao servidor. */
export type Conexao = 'online' | 'offline' | 'sincronizando';

/** O que a faixa de conexão diz; null quando está tudo em dia. */
export function textoDaConexao(conexao: Conexao, pendentes: number, salvaHaTempo: boolean): string | null {
  if (conexao === 'online') return null;
  if (conexao === 'sincronizando') return 'Atualizando a agenda.';
  if (pendentes) return `Sem internet. ${pendentes === 1 ? '1 favorito será enviado' : `${pendentes} favoritos serão enviados`} quando a conexão voltar.`;
  if (salvaHaTempo) return 'Sem internet. Você está vendo a última agenda salva.';
  return 'Sem internet. Seu ingresso e a agenda continuam disponíveis.';
}
