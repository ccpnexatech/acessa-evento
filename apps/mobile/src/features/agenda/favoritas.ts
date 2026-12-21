/** Regras puras dos favoritos guardados no aparelho: o que está marcado e a fila do que falta enviar. */
export interface PedidoDeFavorito {
  readonly atividadeId: string;
  readonly marcar: boolean;
}

export interface EstadoFavoritos {
  readonly ids: readonly string[];
  readonly fila: readonly PedidoDeFavorito[];
}

export const SEM_FAVORITOS: EstadoFavoritos = { ids: [], fila: [] };

/** Muda na hora e guarda o pedido; só a última intenção por atividade fica na fila. */
export function alternarNoEstado(estado: EstadoFavoritos, atividadeId: string): EstadoFavoritos {
  const marcar = !estado.ids.includes(atividadeId);
  return {
    ids: marcar ? [...estado.ids, atividadeId] : estado.ids.filter((id) => id !== atividadeId),
    fila: [...estado.fila.filter((pedido) => pedido.atividadeId !== atividadeId), { atividadeId, marcar }],
  };
}
