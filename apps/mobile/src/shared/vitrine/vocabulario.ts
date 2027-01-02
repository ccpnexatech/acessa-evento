/**
 * Vocabulário da vitrine de eventos (ADR 0042), igual ao da API: categorias
 * e recursos que dá para filtrar. Fica em shared porque a inscrição (Explorar)
 * e as boas-vindas (o que te interessa) falam as mesmas palavras.
 */
import type { NomeIcone } from '@acessa-evento/ui';

export type RecursoEvento = 'libras' | 'legenda' | 'audiodescricao' | 'acesso_sem_degraus';
/** Tudo o que um evento pode oferecer: os que dá para filtrar e os dois que só aparecem na página dele (ADR 0060). */
export type RecursoOferecido = RecursoEvento | 'banheiro_acessivel' | 'lugar_calmo';
/** O que a pessoa pode dizer que a ajuda. Fica só no aparelho dela. */
export type Ajuda = RecursoEvento | 'acompanhante' | 'lugar_calmo';

export const AJUDAS: readonly { valor: Ajuda; rotulo: string }[] = [
  { valor: 'libras', rotulo: 'Libras' }, { valor: 'legenda', rotulo: 'Legenda' }, { valor: 'audiodescricao', rotulo: 'Audiodescrição' },
  { valor: 'acesso_sem_degraus', rotulo: 'Sem degraus' }, { valor: 'acompanhante', rotulo: 'Levo acompanhante' }, { valor: 'lugar_calmo', rotulo: 'Lugar calmo' },
];

/** Categoria do evento. Chama-se tipo porque "categoria" já é a da pessoa (ADR 0026). */
export type TipoEvento = 'congresso' | 'feira' | 'festival' | 'show' | 'curso' | 'esporte' | 'cultura' | 'encontro';

export const TIPOS_EVENTO: readonly { valor: TipoEvento; rotulo: string; icone: NomeIcone }[] = [
  { valor: 'show', rotulo: 'Shows', icone: 'show' },
  { valor: 'festival', rotulo: 'Festivais', icone: 'festival' },
  { valor: 'cultura', rotulo: 'Cultura', icone: 'cultura' },
  { valor: 'congresso', rotulo: 'Congressos', icone: 'congresso' },
  { valor: 'feira', rotulo: 'Feiras', icone: 'estande' },
  { valor: 'curso', rotulo: 'Cursos', icone: 'curso' },
  { valor: 'esporte', rotulo: 'Esporte', icone: 'esporte' },
  { valor: 'encontro', rotulo: 'Encontros', icone: 'equipe' },
];

/** Nome no singular, para o selo do cartão. */
export const NOME_TIPO_EVENTO: Readonly<Record<TipoEvento, string>> = {
  congresso: 'Congresso', feira: 'Feira', festival: 'Festival', show: 'Show',
  curso: 'Curso', esporte: 'Esporte', cultura: 'Cultura', encontro: 'Encontro',
};

export const iconeDoTipo = (tipo: TipoEvento | undefined): NomeIcone =>
  TIPOS_EVENTO.find((opcao) => opcao.valor === tipo)?.icone ?? 'agenda';

/** Recursos que dá para filtrar na vitrine (acompanhante é pedido na inscrição, não oferta). */
export const FILTROS_RECURSO: readonly { valor: RecursoEvento; rotulo: string; curto: string; icone: NomeIcone }[] = [
  { valor: 'libras', rotulo: 'Com Libras', curto: 'Libras', icone: 'libras' },
  { valor: 'legenda', rotulo: 'Legenda', curto: 'Legenda', icone: 'legenda' },
  { valor: 'audiodescricao', rotulo: 'Audiodescrição', curto: 'Audiodescrição', icone: 'audio' },
  { valor: 'acesso_sem_degraus', rotulo: 'Sem degraus', curto: 'Sem degraus', icone: 'semDegraus' },
];
