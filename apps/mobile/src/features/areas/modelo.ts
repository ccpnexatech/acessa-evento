/**
 * O que a área do organizador, o portal do expositor e as credenciais
 * mostram: os tipos que a API devolve (docs/api.md) e as regras puras sobre
 * papéis. Sem I/O.
 */

export interface Convite { readonly id: string; readonly organizacao: string; readonly evento: string | null; readonly parceiro: string | null; readonly papeis: readonly string[]; readonly expiraEm: string }
export interface EventoOrganizado { readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly publicado: boolean; readonly demonstracao: boolean; readonly papeis: readonly string[] }
export interface Inicio { readonly eventos: readonly EventoOrganizado[]; readonly convites: readonly Convite[] }
export interface Participacao { readonly id: string; readonly parceiro: string; readonly categoria: string; readonly situacao: string; readonly papel: string | null; readonly evento: { readonly slug: string; readonly nome: string } }
export interface MinhaCredencial {
  readonly id: string; readonly categoria: string; readonly revogada: boolean; readonly parceiro: string | null; readonly qr: string | null;
  readonly evento: { readonly slug: string; readonly nome: string; readonly inicio: string; readonly fim: string; readonly local: string };
}
export interface AvisoDoEvento { readonly id: string; readonly titulo: string; readonly corpo: string; readonly urgente: boolean; readonly publicadoEm: string }
export interface PontoHoje {
  readonly id: string; readonly nome: string; readonly zona: string | null; readonly ativo: boolean; readonly entradas: number; readonly saidas: number;
  readonly negadas: number; readonly ultimaLeituraEm: string | null; readonly minutosSemSincronizar: number | null; readonly atencao: string | null;
}
export interface Hoje { readonly numeros: { readonly inscritos: number; readonly credenciais: number; readonly entradas: number; readonly leiturasNegadas: number }; readonly pontos: readonly PontoHoje[]; readonly geradoEm: string }
export interface EstandeDoMapa { readonly id: string; readonly codigo: string; readonly situacao: 'livre' | 'reservado' | 'vendido'; readonly tipo: string; readonly larguraM: number; readonly profundidadeM: number; readonly precoCentavos: number }
export interface Portal {
  readonly participacao: Participacao;
  readonly resumo: { readonly estandes: number; readonly areaM2: number; readonly investimentoCentavos: number; readonly nivel: string | null; readonly credenciaisDireito: number; readonly proximoNivel: { readonly nome: string; readonly faltamCentavos: number } | null };
  readonly estandes: readonly { readonly id: string; readonly codigo: string; readonly situacao: string; readonly reservadoAte: string | null; readonly valorCentavos: number | null; readonly tipo: string }[];
  readonly perfil: { readonly nomeExibicao: string; readonly publicado: boolean } | null;
  readonly pedidos: readonly { readonly id: string; readonly servico: string; readonly unidade: string; readonly quantidade: number; readonly valorCentavos: number; readonly situacao: string }[];
  readonly montagem: { readonly tipo: string; readonly situacao: string; readonly observacao: string | null } | null;
  readonly equipe: readonly { readonly pessoaId: string; readonly nome: string; readonly papel: string; readonly credencialId: string | null; readonly credencialRevogada: boolean | null }[];
  readonly contratos: readonly { readonly id: string; readonly situacao: string; readonly via: string; readonly valorCentavos: number; readonly corpo: string }[];
  readonly pendencias: readonly string[];
}

export const NOME_DO_PAPEL: Readonly<Record<string, string>> = {
  dono: 'Dono', admin: 'Administração', conteudo: 'Conteúdo', credenciamento: 'Credenciamento', financeiro: 'Financeiro', comercial: 'Comercial',
  comunicacao: 'Comunicação', operacao: 'Operação', acessibilidade: 'Acessibilidade', responsavel: 'Responsável', equipe: 'Equipe',
};

export const papeisPorExtenso = (papeis: readonly string[]): string => papeis.map((papel) => NOME_DO_PAPEL[papel] ?? papel).join(', ');

/** Papéis que abrem o leitor neste celular (os mesmos que a API aceita em /acessos). */
/** Só a administração altera o evento (política evento_alterar); quem é da organização conta como admin. */
export const podeAdministrar = (papeis: readonly string[]): boolean => papeis.some((papel) => papel === 'dono' || papel === 'admin');

export const podeLer = (papeis: readonly string[]): boolean => papeis.some((papel) => ['dono', 'admin', 'credenciamento', 'operacao'].includes(papel));

/** "Xis Med, no Congresso" para convite de parceiro; senão o evento ou a organização. */
export const tituloDoConvite = (convite: Convite): string =>
  (convite.parceiro ? `${convite.parceiro}, no ${convite.evento ?? 'evento'}` : convite.evento ?? convite.organizacao);

export interface Areas { readonly inicio: Inicio; readonly participacoes: readonly Participacao[]; readonly credenciais: readonly MinhaCredencial[] }

/** Ninguém convidou, nenhuma equipe, nenhum espaço e nenhuma credencial. */
/** O QR de quem só vai ao evento também é uma credencial, mas não faz da pessoa alguém da equipe. */
export const credenciaisDeTrabalho = (credenciais: readonly MinhaCredencial[]): MinhaCredencial[] => credenciais.filter(({ categoria }) => categoria !== 'congressista');

export const semAreas = (areas: Areas): boolean =>
  areas.inicio.eventos.length === 0 && areas.inicio.convites.length === 0 && areas.participacoes.length === 0 && credenciaisDeTrabalho(areas.credenciais).length === 0;

export const contagemDeCredenciais = (total: number): string => (total === 1 ? 'Você tem 1 credencial.' : `Você tem ${total} credenciais.`);

/** Quem só cuida da portaria de um evento vai direto para ela, sem passar pela lista. */
export function portariaDireta({ inicio, participacoes, credenciais }: Areas): string | null {
  const [evento, ...outros] = inicio.eventos;
  const sobra = outros.length + inicio.convites.length + participacoes.length + credenciaisDeTrabalho(credenciais).length;
  return evento && !sobra && evento.papeis.every((papel) => papel === 'credenciamento') ? evento.slug : null;
}

/** Situação de um evento da equipe: demonstração, rascunho ou nada a dizer. */
export const situacaoDoEvento = (evento: Pick<EventoOrganizado, 'demonstracao' | 'publicado'>): string | null =>
  (evento.demonstracao ? 'Evento de demonstração.' : evento.publicado ? null : 'Ainda em rascunho.');
