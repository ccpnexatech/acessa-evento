/** O topo de cada passo da inscrição: fechar no primeiro, voltar nos outros, e onde a pessoa está. */
export interface TopoDoPasso {
  readonly voltar: () => void;
  readonly rotuloVoltar: string;
  readonly sobretitulo: string;
}

export const topoDoPasso = (indice: number, total: number, evento: string, voltar: () => void): TopoDoPasso =>
  ({ voltar, rotuloVoltar: indice === 0 ? 'Fechar' : 'Voltar', sobretitulo: `${evento}, passo ${indice + 1} de ${total}` });
