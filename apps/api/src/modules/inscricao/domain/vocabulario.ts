/** Vocabulário da inscrição: recursos, tipos de evento, métodos e motivos de meia. */
export type RecursoEvento = 'libras' | 'legenda' | 'audiodescricao' | 'acesso_sem_degraus';
export type RecursoPedido = RecursoEvento | 'acompanhante';
export type Metodo = 'pix' | 'cartao';
export type StatusPedido = 'pendente' | 'aprovado' | 'recusado';

export const RECURSOS_EVENTO: readonly RecursoEvento[] = ['libras', 'legenda', 'audiodescricao', 'acesso_sem_degraus'];
export const RECURSOS_PEDIDO: readonly RecursoPedido[] = [...RECURSOS_EVENTO, 'acompanhante'];

/** Tipos de evento da vitrine (ADR 0042); no app, "categoria". */
export const TIPOS_EVENTO = ['congresso', 'feira', 'festival', 'show', 'curso', 'esporte', 'cultura', 'encontro'] as const;
export type TipoEvento = (typeof TIPOS_EVENTO)[number];

/** Motivos de meia-entrada que a pessoa pode declarar; o documento é conferido na entrada, nunca enviado. */
export const MOTIVOS_MEIA = ['estudante', 'idoso', 'pcd', 'acompanhante_pcd', 'jovem_baixa_renda', 'professor', 'doador_sangue'] as const;
export type MotivoMeia = (typeof MOTIVOS_MEIA)[number];
