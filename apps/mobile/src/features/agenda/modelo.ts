import { semAcento } from '../../shared/texto';
/**
 * Modelo e regras puras da agenda: tipos, dias, seções e filtros.
 * Sem React e sem rede, para testar sem esforço.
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

const formatador = (fuso: string, opcoes: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, ...opcoes });

/** Data local do evento (AAAA-MM-DD) de um instante, no fuso do evento. */
export function diaLocal(instante: string, fuso: string): string {
  const partes = formatador(fuso, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(instante));
  const valorDe = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value ?? '';
  return `${valorDe('year')}-${valorDe('month')}-${valorDe('day')}`;
}

export function hora(instante: string, fuso: string): string {
  return formatador(fuso, { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(instante));
}

export interface Dia {
  readonly id: string;
  /** Ex.: "Qua" */
  readonly semana: string;
  /** Ex.: "1 jul" */
  readonly data: string;
  /** Ex.: "quarta-feira, 1 de julho", para o leitor de tela. */
  readonly extenso: string;
}

export function dias(atividades: readonly Atividade[], fuso: string): Dia[] {
  const ids = [...new Set(atividades.map((atividade) => diaLocal(atividade.inicio, fuso)))].sort();
  return ids.map((id) => {
    const meioDia = new Date(`${id}T12:00:00Z`);
    const semana = formatador('UTC', { weekday: 'short' }).format(meioDia).replace('.', '');
    const data = formatador('UTC', { day: 'numeric', month: 'short' }).format(meioDia).replace('.', '').replace(' de ', ' ');
    return {
      id,
      semana: semana.charAt(0).toUpperCase() + semana.slice(1),
      data,
      extenso: formatador('UTC', { weekday: 'long', day: 'numeric', month: 'long' }).format(meioDia),
    };
  });
}

export interface Filtro {
  readonly busca: string;
  readonly recursos: readonly Recurso[];
  readonly soFavoritas: boolean;
}


export function filtrar(atividades: readonly Atividade[], filtro: Filtro, favoritas: ReadonlySet<string>): Atividade[] {
  const termo = semAcento(filtro.busca.trim());
  return atividades.filter((atividade) =>
    (!filtro.soFavoritas || favoritas.has(atividade.id))
    && filtro.recursos.every((recurso) => atividade.recursos.includes(recurso))
    && (!termo || semAcento([atividade.titulo, atividade.resumo ?? '', ...atividade.palestrantes.map((palestrante) => palestrante.nome)].join(' ')).includes(termo)));
}

export interface Secao {
  readonly titulo: 'Agora' | 'A seguir' | 'Já passou';
  readonly atividades: readonly Atividade[];
}

/** Agora (em andamento), A seguir e Já passou, nessa ordem; seções vazias somem. */
export function secoes(atividades: readonly Atividade[], agora: Date): Secao[] {
  const agoraMs = agora.getTime();
  const grupos: Record<Secao['titulo'], Atividade[]> = { Agora: [], 'A seguir': [], 'Já passou': [] };
  for (const atividade of atividades) {
    const inicio = new Date(atividade.inicio).getTime();
    const fim = new Date(atividade.fim).getTime();
    grupos[agoraMs >= fim ? 'Já passou' : agoraMs >= inicio ? 'Agora' : 'A seguir'].push(atividade);
  }
  return (['Agora', 'A seguir', 'Já passou'] as const).filter((chave) => grupos[chave].length).map((titulo) => ({ titulo, atividades: grupos[titulo] }));
}

/** Dia que a agenda abre: hoje, se for dia de evento; senão, o primeiro dia. */
export function diaInicial(lista: readonly Dia[], agora: Date, fuso: string): string | null {
  const hoje = diaLocal(agora.toISOString(), fuso);
  return lista.find((dia) => dia.id === hoje)?.id ?? lista[0]?.id ?? null;
}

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

/** Duração escrita como no design: "45 min", "2 h", "1 h 30". */
export function duracao(inicio: string, fim: string): string {
  const minutos = Math.max(0, Math.round((Date.parse(fim) - Date.parse(inicio)) / 60000));
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (!horas) return `${resto} min`;
  return resto ? `${horas} h ${String(resto).padStart(2, '0')}` : `${horas} h`;
}

/** A sessão está acontecendo neste instante. */
export function acontecendoAgora(atividade: Pick<Atividade, 'inicio' | 'fim'>, agora: Date): boolean {
  const instante = agora.getTime();
  return Date.parse(atividade.inicio) <= instante && instante < Date.parse(atividade.fim);
}
